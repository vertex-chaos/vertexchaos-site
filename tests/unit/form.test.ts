import { describe, expect, it } from "vitest";
import { formspreeError, serviceFromSearch } from "@/lib/form";

describe("serviceFromSearch", () => {
  it("returns a known package id", () => expect(serviceFromSearch("?service=gpo-audit")).toBe("gpo-audit"));
  it.each(["", "?", "?service=", "?service=nope", "?service=GPO-AUDIT", "?other=gpo-audit", "?service=%3Cscript%3E"])(
    "ignores %j",
    (q) => expect(serviceFromSearch(q)).toBeNull(),
  );
  it("uses the first value when repeated", () => expect(serviceFromSearch("?service=gpo-audit&service=x")).toBe("gpo-audit"));
});

describe("formspreeError", () => {
  it("joins Formspree error messages", () => {
    expect(formspreeError({ errors: [{ message: "Email is invalid." }, { message: "Too long." }] })).toBe("Email is invalid. Too long.");
  });
  it.each([null, undefined, "x", 42, {}, { errors: "x" }, { errors: [] }, { errors: [{}, { message: "  " }] }])(
    "falls back for %j",
    (body) => expect(formspreeError(body)).toMatch(/message me on Upwork/),
  );
});
