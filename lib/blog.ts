// Blog posts: Markdown files in content/blog, read at build time only (server components).
// Nothing here ships to the browser. The content is first-party and reviewed in the repo,
// so the rendered HTML is trusted; the renderer still drops raw HTML blocks as a guard.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Marked, type Tokens } from "marked";

export interface PostMeta {
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  summary: string;
  tags: string[];
}

export interface Post extends PostMeta {
  html: string;
  /** Approximate reading time in minutes. */
  minutes: number;
}

const DIR = join(process.cwd(), "content", "blog");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Minimal frontmatter: `key: <JSON value>` per line between `---` fences. */
export function parseFrontmatter(src: string, file: string): { data: Record<string, unknown>; body: string } {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(src);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const data: Record<string, unknown> = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const i = line.indexOf(":");
    if (i < 1) throw new Error(`${file}: bad frontmatter line "${line}"`);
    const key = line.slice(0, i).trim();
    try {
      data[key] = JSON.parse(line.slice(i + 1).trim());
    } catch {
      throw new Error(`${file}: frontmatter "${key}" must be a JSON value`);
    }
  }
  return { data, body: src.slice(m[0].length) };
}

function validate(slug: string, d: Record<string, unknown>): PostMeta {
  const file = `content/blog/${slug}.md`;
  const str = (k: string) => {
    const v = d[k];
    if (typeof v !== "string" || !v.trim()) throw new Error(`${file}: "${k}" must be a non-empty string`);
    return v;
  };
  if (!SLUG.test(slug)) throw new Error(`${file}: file name must be a lowercase slug`);
  const date = str("date");
  if (!DATE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) throw new Error(`${file}: "date" must be YYYY-MM-DD`);
  const tags = d.tags;
  if (!Array.isArray(tags) || tags.some((t) => typeof t !== "string")) throw new Error(`${file}: "tags" must be a string array`);
  return { slug, title: str("title"), date, summary: str("summary"), tags };
}

const marked = new Marked({
  gfm: true,
  renderer: {
    // Drop raw HTML in Markdown: content stays text-only, and nothing can add scripts or handlers.
    html: () => "",
    // Code blocks scroll horizontally on small screens; make them keyboard-focusable (WCAG 2.1.1).
    code({ text, lang }: Tokens.Code) {
      const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const label = lang ? ` aria-label="${lang.replace(/[^a-z0-9+#-]/gi, "")} code"` : ' aria-label="code"';
      return `<pre tabindex="0"${label}><code>${esc}</code></pre>\n`;
    },
  },
});

function load(): Post[] {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.slice(0, -3);
      const { data, body } = parseFrontmatter(readFileSync(join(DIR, f), "utf8"), f);
      const meta = validate(slug, data);
      const words = body.split(/\s+/).filter(Boolean).length;
      return { ...meta, html: marked.parse(body, { async: false }), minutes: Math.max(1, Math.round(words / 220)) };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

let cache: Post[] | undefined;
export function getPosts(): Post[] {
  return (cache ??= load());
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
