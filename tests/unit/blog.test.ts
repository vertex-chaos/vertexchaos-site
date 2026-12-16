import { describe, expect, it } from "vitest";
import { formatDate, getPost, getPosts, parseFrontmatter } from "@/lib/blog";

describe("parseFrontmatter", () => {
  it("parses JSON values and returns the body", () => {
    const { data, body } = parseFrontmatter('---\ntitle: "A: B"\ntags: ["x", "y"]\n---\nHello', "t.md");
    expect(data).toEqual({ title: "A: B", tags: ["x", "y"] });
    expect(body).toBe("Hello");
  });
  it.each([
    ["no fence", "title: x\n", /missing frontmatter/],
    ["unquoted value", "---\ntitle: hello\n---\n", /must be a JSON value/],
    ["no key", "---\n: \"x\"\n---\n", /bad frontmatter line/],
  ])("rejects %s", (_n, src, err) => expect(() => parseFrontmatter(src, "t.md")).toThrow(err));
});

describe("posts", () => {
  const posts = getPosts();
  it("loads every post with valid metadata, newest first", () => {
    expect(posts.length).toBeGreaterThanOrEqual(3);
    for (const p of posts) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.summary.length).toBeGreaterThan(40);
      expect(p.minutes).toBeGreaterThan(0);
    }
    expect([...posts].map((p) => p.date)).toEqual([...posts].map((p) => p.date).sort().reverse());
  });
  it("renders no raw HTML, scripts or event handlers", () => {
    for (const p of posts) {
      expect(p.html).not.toMatch(/<script|<iframe|<style|\son\w+=|javascript:/i);
    }
  });
  it("makes code blocks focusable and escapes their content", () => {
    const n8n = getPost("how-i-wire-claude-into-ops-workflows-with-n8n")!;
    expect(n8n.html).toMatch(/<pre tabindex="0" aria-label="json code">/);
    expect(n8n.html).not.toContain("<code>{{ $json");
  });
  it("formats dates in UTC", () => expect(formatDate("2026-07-01")).toBe("July 1, 2026"));
});
