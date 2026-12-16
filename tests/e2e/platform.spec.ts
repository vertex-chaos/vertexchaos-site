import { expect, test } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { watchConsole } from "./helpers";

// Behaviour of the deployed static site on Cloudflare Pages (served locally by wrangler).

test("security headers are present on HTML responses", async ({ request }) => {
  for (const path of ["/", "/privacy", "/does-not-exist"]) {
    const h = (await request.get(path)).headers();
    expect(h["strict-transport-security"], path).toContain("max-age=31536000");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["permissions-policy"], path).toContain("camera=()");
  }
});

test("every page carries a hash-based script CSP with no unsafe-inline", async ({ page }) => {
  for (const path of ["/", "/privacy", "/does-not-exist"]) {
    await page.goto(path);
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
    expect(csp, path).toMatch(/script-src 'self' 'sha256-/);
    expect(csp, path).not.toMatch(/unsafe-inline|unsafe-eval/);
  }
});

test("CSP actually blocks injected inline scripts", async ({ page }) => {
  await page.goto("/");
  const violated = page.evaluate(
    () => new Promise<boolean>((res) => {
      document.addEventListener("securitypolicyviolation", () => res(true), { once: true });
      setTimeout(() => res(false), 2000);
    }),
  );
  await page.evaluate(() => {
    const s = document.createElement("script");
    s.textContent = "window.__pwned = true";
    document.body.appendChild(s);
  });
  expect(await violated).toBe(true);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: boolean }).__pwned)).toBeUndefined();
});

test("hashed build assets are cached immutably; HTML is not", async ({ page, request }) => {
  const assets: string[] = [];
  page.on("response", (r) => { if (r.url().includes("/_next/static/")) assets.push(r.url()); });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(assets.length).toBeGreaterThan(0);
  const a = await request.get(assets[0]);
  expect(a.headers()["cache-control"]).toContain("immutable");
  expect((await request.get("/")).headers()["cache-control"] ?? "").not.toContain("immutable");
});

test("unknown paths return a real 404 with the styled page and noindex", async ({ page }) => {
  const c = watchConsole(page, { allow: [/status of 404/] });
  const res = await page.goto("/this/does/not/exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("href", "/");
  c.assertClean();
});

test("trailing slash and .html variants redirect to the canonical URL", async ({ request }) => {
  for (const [from, to] of [["/privacy/", "/privacy"], ["/privacy.html", "/privacy"], ["/index.html", "/"]]) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect([301, 308], from).toContain(r.status());
    expect(new URL(r.headers()["location"], "http://x").pathname, from).toBe(to);
  }
});

test("privacy page renders and is canonical", async ({ page }) => {
  const c = watchConsole(page);
  const res = await page.goto("/privacy");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Privacy policy");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://vertexchaos.com/privacy");
  await expect(page.getByText("within 12 months")).toBeVisible();
  await expect(page.getByText("within 30 days")).toBeVisible();
  c.assertClean();
});

test("robots.txt and sitemap.xml are valid and list only canonical pages", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/User-Agent: \*/i);
  expect(robots).toContain("Sitemap: https://vertexchaos.com/sitemap.xml");
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toEqual([
    "https://vertexchaos.com",
    "https://vertexchaos.com/blog",
    "https://vertexchaos.com/blog/how-i-wire-claude-into-ops-workflows-with-n8n",
    "https://vertexchaos.com/blog/what-802-1x-actually-breaks",
    "https://vertexchaos.com/blog/powershell-whatif-the-safest-flag-you-never-use",
    "https://vertexchaos.com/privacy",
  ]);
  for (const u of urls) expect((await request.get(new URL(u).pathname || "/")).status()).toBe(200);
});

test("home page JavaScript stays within budget", async ({ request }) => {
  // Measure exactly the scripts the home HTML references (deterministic; excludes route prefetches).
  const html = await (await request.get("/")).text();
  const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  expect(srcs.length).toBeGreaterThan(0);
  let gz = 0;
  for (const src of srcs) gz += gzipSync((await (await request.get(src)).body()), { level: 9 }).length;
  // Gzipped bytes (what visitors download). React + Next.js runtime is ~190 KB of this.
  // Raise deliberately, never by accident.
  expect(gz).toBeLessThan(230 * 1024);
});

test("fonts are self-hosted (no third-party requests besides analytics/forms)", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const host = new URL(r.url()).host;
    if (!["127.0.0.1:8788"].includes(host)) external.push(r.url());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(external).toEqual([]);
});

test("legacy URLs from the old site redirect temporarily to the right section", async ({ request }) => {
  const cases: [string, string][] = [
    ["/services", "/#packages"], ["/contact", "/#contact"], ["/about", "/#about"], ["/work", "/#work"],
    ["/work/ad-migration-consolidation", "/#work"],
    ["/thanks", "/"], ["/repos", "/"],
  ];
  for (const [from, to] of cases) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(302);
    const loc = new URL(r.headers()["location"], "http://x");
    expect(loc.pathname + loc.hash, from).toBe(to);
  }
});

test("built assets contain no email addresses, rates or prices", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const walk = (d: string): string[] =>
    readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  for (const f of walk("dist").filter((f) => /\.(html|js|txt|json|xml)$/.test(f))) {
    const s = readFileSync(f, "utf8");
    expect(s, f).not.toMatch(/[\w.+-]+@vertexchaos\.com/i);
    expect(s, f).not.toMatch(/\$\d+(\.\d+)?\/hr/);
    expect(s, f).not.toMatch(/\bprice\s*:\s*\d|\$\d{3,}/);
  }
});
