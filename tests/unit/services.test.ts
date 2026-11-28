import { describe, expect, it } from "vitest";
import { allPackages, contactHref, offerCatalog, serviceCategories } from "@/lib/services";

describe("service data integrity", () => {
  it("has unique, URL-safe package ids", () => {
    const ids = allPackages.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has unique category ids that don't collide with package ids or page anchors", () => {
    const cats = serviceCategories.map((c) => c.id);
    expect(new Set(cats).size).toBe(cats.length);
    const reserved = ["main", "services", "work", "experience", "process", "packages", "faq", "contact", ...allPackages.map((p) => p.id)];
    for (const c of cats) expect(reserved).not.toContain(c);
  });

  it("every category has packages with copy and no price data", () => {
    for (const c of serviceCategories) {
      expect(c.packages.length).toBeGreaterThan(0);
      for (const p of c.packages) {
        expect(Object.keys(p).some((k) => /price|rate|cost/i.test(k))).toBe(false);
        expect(p.title.trim()).not.toBe("");
        expect(p.body.trim().length).toBeGreaterThan(20);
      }
    }
  });
});

describe("contactHref", () => {
  it("links to the contact section with an encoded id", () => {
    expect(contactHref("gpo-audit")).toBe("/?service=gpo-audit#contact");
    expect(contactHref("a b&c")).toBe("/?service=a%20b%26c#contact");
  });
});

describe("offerCatalog", () => {
  it("contains every package exactly once and publishes no prices", () => {
    const cat = offerCatalog();
    const offers = cat.itemListElement.flatMap((c) => c.itemListElement);
    expect(offers).toHaveLength(allPackages.length);
    for (const o of offers) expect(JSON.stringify(o)).not.toMatch(/price/i);
    expect(() => JSON.stringify(cat)).not.toThrow();
  });
});
