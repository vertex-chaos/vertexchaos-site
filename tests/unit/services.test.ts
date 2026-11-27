import { describe, expect, it } from "vitest";
import { allPackages, categoryFromPrice, contactHref, formatPrice, offerCatalog, serviceCategories } from "@/lib/services";

describe("service data integrity", () => {
  it("has unique, URL-safe package ids", () => {
    const ids = allPackages.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has unique category ids that don't collide with package ids or page anchors", () => {
    const cats = serviceCategories.map((c) => c.id);
    expect(new Set(cats).size).toBe(cats.length);
    const reserved = ["main", "services", "work", "experience", "process", "pricing", "faq", "contact", ...allPackages.map((p) => p.id)];
    for (const c of cats) expect(reserved).not.toContain(c);
  });

  it("every category has packages with positive integer prices and copy", () => {
    for (const c of serviceCategories) {
      expect(c.packages.length).toBeGreaterThan(0);
      for (const p of c.packages) {
        expect(Number.isInteger(p.price) && p.price > 0).toBe(true);
        expect(p.title.trim()).not.toBe("");
        expect(p.body.trim().length).toBeGreaterThan(20);
      }
    }
  });
});

describe("formatPrice", () => {
  it.each([
    [{ price: 199 }, "$199"],
    [{ price: 1600, period: "month" as const }, "$1,600/mo"],
    [{ price: 500, from: true }, "from $500"],
    [{ price: 425, from: true, period: "month" as const }, "from $425/mo"],
  ])("%o -> %s", (input, out) => expect(formatPrice(input)).toBe(out));
});

describe("categoryFromPrice", () => {
  it("uses the lowest package price", () => {
    const infra = serviceCategories.find((c) => c.id === "infrastructure")!;
    expect(categoryFromPrice(infra)).toBe("from $199");
    const ret = serviceCategories.find((c) => c.id === "retainers")!;
    expect(categoryFromPrice(ret)).toBe("from $425/mo");
  });

  it("throws on an empty category instead of crashing the build obscurely", () => {
    expect(() => categoryFromPrice({ ...serviceCategories[0], packages: [] })).toThrow(/no packages/);
  });
});

describe("contactHref", () => {
  it("links to the contact section with an encoded id", () => {
    expect(contactHref("gpo-audit")).toBe("/?service=gpo-audit#contact");
    expect(contactHref("a b&c")).toBe("/?service=a%20b%26c#contact");
  });
});

describe("offerCatalog", () => {
  it("contains every package exactly once with USD pricing", () => {
    const cat = offerCatalog();
    const offers = cat.itemListElement.flatMap((c) => c.itemListElement);
    expect(offers).toHaveLength(allPackages.length);
    for (const o of offers) {
      expect(o.priceCurrency).toBe("USD");
      expect("price" in o || "priceSpecification" in o).toBe(true);
    }
    expect(() => JSON.stringify(cat)).not.toThrow();
  });
});
