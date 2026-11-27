import { expect, test } from "@playwright/test";
import { SECTIONS } from "./helpers";

test("skip link is the first tab stop and moves focus to main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator("main")).toBeFocused();
});

test("focus indicator is visible on keyboard focus", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe("none");
});

test("sticky header stays visible after scrolling", async ({ page }) => {
  await page.goto("/");
  await page.locator("#packages").scrollIntoViewIfNeeded();
  await expect(page.locator("header").first()).toBeInViewport();
});

test("anchored section headings are not hidden under the sticky header", async ({ page }) => {
  await page.goto("/#packages");
  await page.waitForTimeout(400);
  const headerBottom = await page.locator("header").first().evaluate((h) => h.getBoundingClientRect().bottom);
  const top = await page.locator("#packages-h").evaluate((h) => h.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(headerBottom);
});

test.describe("desktop nav", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");
  test("links scroll to their sections", async ({ page }) => {
    await page.goto("/");
    for (const [label, id] of [["Services", "services"], ["Work", "work"], ["Experience", "experience"], ["Packages", "packages"], ["FAQ", "faq"]]) {
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });
});

test.describe("mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("opens, traps focus, closes on Escape and restores focus", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("background is inert while open", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    expect(await page.locator("main").evaluate((m) => m.closest("[aria-hidden='true'],[inert]") !== null || document.body.style.pointerEvents === "none")).toBe(true);
  });

  test("link closes the menu and lands on the section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Packages" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(/#packages$/);
    await expect(page.locator("#packages")).toBeInViewport();
  });

  test("close button and overlay click both close", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    // Wait until the dialog is open and settled: Radix attaches its outside-click listener after mount.
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeVisible();
    await dialog.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    await page.mouse.click(10, page.viewportSize()!.height - 10);
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("tap targets meet WCAG 2.5.8 target size (24px or spacing exception)", async ({ page }) => {
    await page.goto("/");
    const failing = await page.locator("a:visible, button:visible, select:visible, input:visible, textarea:visible").evaluateAll((els) => {
      // Exempt: links inside running text (WCAG "inline" exception) and the visually hidden skip link.
      const targets = els.filter((e) => !e.closest("p, dd") && !e.classList.contains("sr-only"));
      const boxes = targets.map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && r.height > 0);
      const center = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2];
      return boxes
        .filter(({ r }) => r.width < 24 || r.height < 24)
        .filter(({ e, r }) => {
          // Spacing exception: a 24px circle on this target's center must not overlap any other target's circle.
          const [x, y] = center(r);
          return boxes.some((o) => o.e !== e && Math.hypot(center(o.r)[0] - x, center(o.r)[1] - y) < 24);
        })
        .map(({ e, r }) => `${(e.textContent || e.getAttribute("aria-label") || "").trim()} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    expect(failing).toEqual([]);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all content is visible and the form still posts to Formspree", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toBeVisible();
    const form = page.locator("#contact form");
    await expect(form).toHaveAttribute("action", /^https:\/\/formspree\.io\/f\//);
    await expect(form).toHaveAttribute("method", /post/i);
  });

  test("mobile users still get navigation links", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Main (no script)" }).getByRole("link", { name: "Packages" })).toBeVisible();
  });
});
