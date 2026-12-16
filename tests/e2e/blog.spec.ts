import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { watchConsole } from "./helpers";

// Slugs are the old site's URLs: they must keep working (links and search results point at them).
const POSTS = [
  { slug: "how-i-wire-claude-into-ops-workflows-with-n8n", title: "How we wire Claude into ops workflows with n8n" },
  { slug: "what-802-1x-actually-breaks", title: "What 802.1X actually breaks (and why it matters before you deploy)" },
  { slug: "powershell-whatif-the-safest-flag-you-never-use", title: "PowerShell -WhatIf: the safest flag you never use" },
];

test("blog index lists every post, newest first, and links resolve", async ({ page }) => {
  const c = watchConsole(page);
  const res = await page.goto("/blog");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Field notes");
  const links = page.locator("main article h2 a");
  await expect(links).toHaveText(POSTS.map((p) => p.title));
  for (const p of POSTS) await expect(page.getByRole("link", { name: p.title })).toHaveAttribute("href", `/blog/${p.slug}`);
  c.assertClean();
});

for (const p of POSTS) {
  test(`post renders at its original URL: ${p.slug}`, async ({ page }) => {
    const c = watchConsole(page);
    const res = await page.goto(`/blog/${p.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(p.title);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `https://vertexchaos.com/blog/${p.slug}`);
    await expect(page.locator(".prose-vc h2").first()).toBeVisible();
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld["@type"]).toBe("BlogPosting");
    expect(ld.headline).toBe(p.title);
    // Calls to action: contact form and Upwork.
    await expect(page.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/#contact");
    c.assertClean();
  });
}

test("old trailing-slash post URLs redirect to the canonical URL", async ({ request }) => {
  const r = await request.get(`/blog/${POSTS[1].slug}/`, { maxRedirects: 0 });
  expect([301, 308]).toContain(r.status());
  expect(new URL(r.headers()["location"], "http://x").pathname).toBe(`/blog/${POSTS[1].slug}`);
});

test("unknown post is a real 404", async ({ request }) => {
  expect((await request.get("/blog/does-not-exist")).status()).toBe(404);
});

test("blog pages pass axe WCAG 2.2 AA", async ({ page }) => {
  for (const path of ["/blog", `/blog/${POSTS[0].slug}`, `/blog/${POSTS[1].slug}`]) {
    await page.goto(path);
    const r = await new AxeBuilder({ page } as never).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations, path).toEqual([]);
  }
});

test("code blocks scroll inside themselves and never widen the page", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/blog/${POSTS[0].slug}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const pre = page.locator(".prose-vc pre").first();
    await expect(pre).toHaveAttribute("tabindex", "0");
  }
});

test("posts are written in company voice and contain no prices, emails or employer names", async ({ page }) => {
  for (const p of POSTS) {
    await page.goto(`/blog/${p.slug}`);
    const text = await page.locator("main").innerText();
    expect(text, p.slug).not.toMatch(/\bI('m|'ve|'ll)?\b|\bmy\b/);
    expect(text, p.slug).not.toMatch(/\$\s?\d/);
    expect(text, p.slug).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
    expect(text, p.slug).not.toMatch(/daimler/i);
  }
});

test("header nav links to the blog", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const nav = isMobile ? page.getByRole("dialog") : page.locator("header nav[aria-label=Main]");
  await nav.getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.locator("h1")).toHaveText("Field notes");
});
