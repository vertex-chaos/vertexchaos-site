import { expect, type Page } from "@playwright/test";

/** Collects console errors, page errors and CSP violations; call assertClean() at the end. */
export function watchConsole(page: Page, opts: { allow?: RegExp[] } = {}) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() !== "error" && !/Content.Security.Policy|Refused to/i.test(m.text())) return;
    if (opts.allow?.some((r) => r.test(m.text()))) return;
    problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return { assertClean: () => expect(problems, problems.join("\n")).toEqual([]) };
}

export const SECTIONS = ["services", "work", "experience", "process", "packages", "faq", "contact"] as const;
