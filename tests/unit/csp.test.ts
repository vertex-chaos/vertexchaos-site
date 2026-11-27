import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { applyCsp, inlineScripts, lint, policy, sha256 } from "../../scripts/csp.mjs";

const page = (head: string, body = "") =>
  `<!DOCTYPE html><html><head><meta charSet="utf-8"/>${head}</head><body>${body}</body></html>`;

describe("inlineScripts", () => {
  it("collects executable inline scripts only", () => {
    const html = page(
      `<script>a()</script><script type="module">b()</script><script src="/x.js"></script>` +
        `<script type="application/ld+json">{"x":1}</script><script type="application/json">{}</script><script async="">c()</script>`,
    );
    expect(inlineScripts(html)).toEqual(["a()", "b()", "c()"]);
  });
  it("keeps empty inline scripts (they still need a hash)", () => expect(inlineScripts(page("<script></script>"))).toEqual([""]));
});

describe("sha256", () => {
  it("matches the CSP hash format", () => {
    const expected = createHash("sha256").update("a()").digest("base64");
    expect(sha256("a()")).toBe(`'sha256-${expected}'`);
  });
  it("hashes UTF-8 bytes", () => expect(sha256("é")).toBe(`'sha256-${createHash("sha256").update("é", "utf8").digest("base64")}'`));
});

describe("policy", () => {
  it("never allows unsafe-inline or unsafe-eval for scripts and dedupes hashes", () => {
    const p = policy(["'sha256-a'", "'sha256-a'"]);
    expect(p).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(p.match(/sha256-a/g)).toHaveLength(1);
    expect(p).toMatch(/object-src 'none'/);
  });
});

describe("applyCsp", () => {
  it("inserts the meta right after charset, before any script", () => {
    const out = applyCsp(page("<script>a()</script>"));
    expect(out.indexOf('http-equiv="Content-Security-Policy"')).toBeLessThan(out.indexOf("<script"));
    expect(out.indexOf("Content-Security-Policy")).toBeLessThan(1024);
    expect(out).toContain(sha256("a()"));
  });
  it("is idempotent", () => {
    const once = applyCsp(page("<script>a()</script>"));
    expect(applyCsp(once)).toBe(once);
    expect(once.match(/Content-Security-Policy/g)).toHaveLength(1);
  });
  it("falls back to <head> when there is no charset meta", () => {
    expect(applyCsp("<html><head><title>x</title></head></html>")).toMatch(/<head><meta http-equiv/);
  });
  it("throws without a <head>", () => expect(() => applyCsp("<p>x</p>")).toThrow(/head/));
});

describe("lint", () => {
  it("flags inline handlers and javascript: URLs", () => {
    expect(lint(page("", `<a href="javascript:alert(1)">x</a><button onclick="x()">y</button>`))).toHaveLength(2);
  });
  it("does not flag script bodies or look-alike attributes", () => {
    expect(lint(page("<script>var a='onclick=1'</script>", `<div data-onclick="x" content="javascript is fun">x</div>`))).toEqual([]);
  });
});
