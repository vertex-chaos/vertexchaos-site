import { expect, test, type Page } from "@playwright/test";
import { watchConsole } from "./helpers";

const FORMSPREE = "https://formspree.io/f/**";

async function fill(page: Page, overrides: Partial<Record<"name" | "email" | "message", string>> = {}) {
  await page.getByLabel("Name").fill(overrides.name ?? "Test Person");
  await page.getByLabel("Email").fill(overrides.email ?? "test@example.com");
  await page.getByLabel("What's going on?").fill(overrides.message ?? "Our AD has 4 DCs and two are on Server 2012.");
}
const submit = (page: Page) => page.getByRole("button", { name: /send message/i });

test.beforeEach(async ({ page }) => {
  await page.goto("/#contact");
});

test("successful submit shows confirmation, moves focus, sends expected fields", async ({ page }) => {
  const c = watchConsole(page);
  let body = "";
  await page.route(FORMSPREE, async (route) => {
    body = route.request().postData() ?? "";
    expect(route.request().headers()["accept"]).toBe("application/json");
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await fill(page);
  await page.getByLabel(/Package/).selectOption("gpo-audit");
  await submit(page).click();
  const ok = page.getByRole("status");
  await expect(ok).toContainText("Thanks");
  await expect(ok).toBeFocused();
  for (const f of ["Test Person", "test@example.com", "_subject", "_gotcha", "Group Policy Audit"]) expect(body).toContain(f);
  c.assertClean();
});

test("required fields block submission and nothing is sent", async ({ page }) => {
  let sent = false;
  await page.route(FORMSPREE, (r) => { sent = true; return r.fulfill({ status: 200, body: "{}" }); });
  await submit(page).click();
  await page.waitForTimeout(300);
  expect(sent).toBe(false);
  expect(await page.getByLabel("Name").evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
});

test("invalid email is rejected by the browser", async ({ page }) => {
  let sent = false;
  await page.route(FORMSPREE, (r) => { sent = true; return r.fulfill({ status: 200, body: "{}" }); });
  await fill(page, { email: "not-an-email" });
  await submit(page).click();
  await page.waitForTimeout(300);
  expect(sent).toBe(false);
});

test("Formspree validation error is shown in an alert and the form stays usable", async ({ page }) => {
  await page.route(FORMSPREE, (r) =>
    r.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ errors: [{ message: "Email is invalid." }] }) }),
  );
  await fill(page);
  await submit(page).click();
  await expect(page.locator("#contact").getByRole("alert")).toContainText("Email is invalid.");
  await expect(submit(page)).toBeEnabled();
  await expect(page.getByLabel("Name")).toHaveValue("Test Person");
});

test("non-JSON server error falls back to a generic message with the email address", async ({ page }) => {
  await page.route(FORMSPREE, (r) => r.fulfill({ status: 502, contentType: "text/html", body: "<h1>Bad gateway</h1>" }));
  await fill(page);
  await submit(page).click();
  await expect(page.locator("#contact").getByRole("alert")).toContainText("automation@vertexchaos.com");
});

test("network failure shows an error", async ({ page }) => {
  await page.route(FORMSPREE, (r) => r.abort("internetdisconnected"));
  await fill(page);
  await submit(page).click();
  await expect(page.locator("#contact").getByRole("alert")).toContainText(/Couldn't reach/);
});

test("double clicking submits only once", async ({ page }) => {
  let count = 0;
  await page.route(FORMSPREE, async (r) => {
    count++;
    await new Promise((res) => setTimeout(res, 500));
    await r.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  await fill(page);
  await submit(page).dblclick();
  await expect(page.getByRole("button", { name: /sending/i })).toBeDisabled();
  await expect(page.getByRole("status")).toBeVisible();
  expect(count).toBe(1);
});

test("?service= preselects a known package", async ({ page }) => {
  await page.goto("/?service=m365-security-hardening#contact");
  await expect(page.getByLabel(/Package/)).toHaveValue("m365-security-hardening");
});

test("unknown or hostile ?service= values are ignored", async ({ page }) => {
  for (const q of ["nope", "%3Cimg%20src%3Dx%3E", ""]) {
    await page.goto(`/?service=${q}#contact`);
    await expect(page.getByLabel(/Package/)).toHaveValue("");
  }
});

test("package 'Request a quote' buttons preselect their package", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Request a quote: Active Directory Remediation" }).click();
  await expect(page).toHaveURL(/\?service=ad-cleanup-sprint#contact$/);
  await expect(page.getByLabel(/Package/)).toHaveValue("ad-cleanup-sprint");
});

test("length limits and autocomplete hints are set", async ({ page }) => {
  await expect(page.getByLabel("Name")).toHaveAttribute("maxlength", "100");
  await expect(page.getByLabel("Name")).toHaveAttribute("autocomplete", "name");
  await expect(page.getByLabel("Email")).toHaveAttribute("maxlength", "254");
  await expect(page.getByLabel("Email")).toHaveAttribute("autocomplete", "email");
  await expect(page.getByLabel("What's going on?")).toHaveAttribute("maxlength", "5000");
  await page.getByLabel("Name").fill("x".repeat(500));
  await expect(page.getByLabel("Name")).toHaveValue("x".repeat(100));
});

test("honeypot is not reachable by keyboard or assistive tech", async ({ page }) => {
  const trap = page.locator("#_gotcha");
  await expect(trap).toHaveAttribute("tabindex", "-1");
  expect(await trap.evaluate((el) => el.closest("[aria-hidden='true']") !== null)).toBe(true);
  expect(await trap.isVisible()).toBe(false);
});

test("unicode and very long messages are submitted intact", async ({ page }) => {
  let body = "";
  await page.route(FORMSPREE, async (r) => { body = r.request().postData() ?? ""; await r.fulfill({ status: 200, contentType: "application/json", body: "{}" }); });
  const msg = "Hola, ¿pueden ayudarnos? 日本語 🙂 " + "a".repeat(4900);
  await fill(page, { name: "José Ñúñez", message: msg });
  await submit(page).click();
  await expect(page.getByRole("status")).toBeVisible();
  expect(body).toContain("José Ñúñez");
  expect(body).toContain("¿pueden ayudarnos? 日本語 🙂");
});
