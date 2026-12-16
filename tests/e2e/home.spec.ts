import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SECTIONS, watchConsole } from "./helpers";

test.describe("home page", () => {
  test("renders with no console errors or CSP violations", async ({ page }) => {
    const c = watchConsole(page);
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Senior infrastructure engineering");
    for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toBeVisible();
    c.assertClean();
  });

  test("SEO metadata is complete and absolute", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/vertex chaos/);
    const meta = (sel: string) => page.locator(sel).first().getAttribute("content");
    expect((await meta('meta[name="description"]'))!.length).toBeGreaterThan(80);
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe("https://vertexchaos.com");
    expect(await meta('meta[property="og:image"]')).toBe("https://vertexchaos.com/og.png");
    expect(await meta('meta[property="og:image:alt"]')).toBeTruthy();
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    const types = ld["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(["ProfessionalService", "Person", "FAQPage"]);
    expect(ld["@graph"][0].hasOfferCatalog.itemListElement.length).toBe(3);
    expect(ld["@graph"][2].mainEntity.length).toBeGreaterThan(0);
  });

  test("og image and favicon are served", async ({ request }) => {
    const og = await request.get("/og.png");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
    expect((await request.get("/favicon.svg")).status()).toBe(200);
  });

  test("has no serious accessibility violations (axe, WCAG 2.2 AA)", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Cast: @axe-core/playwright bundles its own playwright-core types, which lag @playwright/test.
    const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });

  test("every in-page link points to an existing target", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const h of hrefs.filter((h) => h.startsWith("#") || h.startsWith("/#") || h.startsWith("/?"))) {
      const id = h.split("#")[1];
      if (id) await expect(page.locator(`[id="${id}"]`), `target for ${h}`).toHaveCount(1);
    }
  });

  test("every internal page link resolves", async ({ page, request }) => {
    await page.goto("/");
    const paths = await page.locator("a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split(/[?#]/)[0] || "/"))]);
    for (const p of paths) expect((await request.get(p)).status(), p).toBe(200);
  });

  test("external links open safely", async ({ page }) => {
    await page.goto("/");
    for (const a of await page.locator('a[target="_blank"]').all()) {
      expect(await a.getAttribute("rel")).toMatch(/noopener/);
    }
  });

  test("ids are unique", async ({ page }) => {
    await page.goto("/");
    const ids = await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});

test.describe("layout", () => {
  for (const width of [320, 360, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("text stays readable at 200% zoom (no clipped headings)", async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 900 });
    await page.goto("/");
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("motion and rendering preferences", () => {
  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const h1 = page.locator("h1");
    expect(await h1.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await h1.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("animated hero ends fully visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect.poll(() => page.locator("h1").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("forced-colors mode still renders all sections", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toBeVisible();
  });
});

test.describe("FAQ", () => {
  test("questions expand and collapse with mouse and keyboard", async ({ page }) => {
    await page.goto("/#faq");
    const first = page.locator("#faq details").first();
    await expect(first).not.toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first).not.toHaveAttribute("open", "");
  });
});

test("owner-confirmed case-study results are shown", async ({ page }) => {
  await page.goto("/");
  const results = page.locator("#work [aria-label='Results'] li");
  for (const s of ["Secure Score 34 → 71 in 30 days", "AD object count reduced by 60%", "Average response time 4 h → under 15 min"]) {
    await expect(results.filter({ hasText: s })).toHaveCount(1);
  }
  // "10,000+ accounts" contradicted the source case study (user count withheld); keep it off the site.
  expect(await page.locator("main").innerText()).not.toContain("10,000");
});

test("former employer is never named", async ({ page }) => {
  for (const path of ["/", "/privacy", "/does-not-exist"]) {
    await page.goto(path);
    expect(await page.content()).not.toMatch(/daimler/i);
  }
});

test("no reply-time commitment is published", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("body").innerText()).not.toMatch(/repl(y|ies) within|within \d+ (business )?hours? (of|on)|response within/i);
});

test("no prices are published on the page or in structured data", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("body").innerText()).not.toMatch(/\$\s?\d/);
  expect(await page.content()).not.toMatch(/priceRange|priceCurrency|"price"/);
  for (const o of await page.locator("#service option").allTextContents()) expect(o).not.toMatch(/\$/);
});

test("primary calls to action invite contact, not commitment", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("body").innerText()).not.toMatch(/start a project/i);
});

test("header and footer carry a 'Hire me on Upwork' link to the clean profile URL", async ({ page, isMobile }) => {
  const profile = /^https:\/\/www\.upwork\.com\/freelancers\/~[0-9a-f]+$/; // no tracking or query parameters
  const check = async (link: import("@playwright/test").Locator) => {
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", profile);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  };
  await page.goto("/");
  const name = /Hire me on Upwork/;
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await check(page.getByRole("dialog").getByRole("link", { name }));
    await page.keyboard.press("Escape");
  } else {
    await check(page.locator("header").getByRole("link", { name }));
  }
  await check(page.locator("footer").getByRole("link", { name }));
});

test("no email address is published anywhere (owner approval required)", async ({ page }) => {
  for (const path of ["/", "/privacy", "/does-not-exist"]) {
    await page.goto(path);
    const html = await page.content();
    expect(html).not.toMatch(/mailto:/i);
    expect(html).not.toMatch(/[\w.+-]+@vertexchaos\.com/i);
    expect(await page.locator("body").innerText()).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  }
});

test("brand is never title-cased as 'Vertex Chaos'", async ({ page }) => {
  for (const path of ["/", "/privacy", "/does-not-exist"]) {
    await page.goto(path);
    expect(await page.content()).not.toContain("Vertex Chaos");
  }
});

test("no résumé content: no career history, employers, education or certifications", async ({ page }) => {
  await page.goto("/");
  for (const h of ["Career", "Education", "Certification"]) {
    await expect(page.getByRole("heading", { name: h, exact: true })).toHaveCount(0);
  }
  const html = await page.content();
  for (const s of ["commercial-vehicle", "INTERCALL", "Grupo Bocar", "Atemajac", "AZ-900", "Support Analyst", "alumniOf"]) {
    expect(html).not.toContain(s);
  }
});

test("site copy is in company voice and LinkedIn is not linked", async ({ page }) => {
  for (const path of ["/", "/privacy"]) {
    await page.goto(path);
    const text = (await page.locator("body").innerText()).replace(/Hire me( on Upwork)?/g, "");
    expect(text, path).not.toMatch(/\bI('m|'ve|'ll)?\b|\bmy\b|\bme\b/);
    expect(await page.content(), path).not.toMatch(/linkedin/i);
  }
});
