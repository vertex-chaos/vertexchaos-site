// Per-page Content-Security-Policy for a static Next.js export.
// Next.js App Router emits inline bootstrap scripts; instead of allowing
// 'unsafe-inline' we hash each one and allow exactly those hashes.
import { createHash } from "node:crypto";

export const META_MARKER = 'data-csp="generated"';

const EXECUTABLE_TYPES = new Set(["", "text/javascript", "application/javascript", "module"]);

/** Inline <script> bodies whose type is executable (JSON-LD / JSON data blocks excluded). */
export function inlineScripts(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const [, attrs, body] = m;
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? "").toLowerCase();
    if (!EXECUTABLE_TYPES.has(type)) continue;
    out.push(body);
  }
  return out;
}

export function sha256(text) {
  return `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
}

export function policy(hashes) {
  const uniq = [...new Set(hashes)].sort();
  return [
    "default-src 'self'",
    ["script-src 'self'", ...uniq, "https://static.cloudflareinsights.com"].join(" "),
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://formspree.io https://cloudflareinsights.com",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self' https://formspree.io",
  ].join("; ");
}

/** Problems a hash-based CSP cannot fix: inline event handlers and javascript: URLs. */
export function lint(html) {
  const issues = [];
  const tags = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").match(/<[a-z][^>]*>/gi) ?? [];
  for (const t of tags) {
    if (/\son[a-z]+\s*=/i.test(t)) issues.push(`inline event handler: ${t.slice(0, 120)}`);
    if (/\b(href|src|action)\s*=\s*["']?\s*javascript:/i.test(t)) issues.push(`javascript: URL: ${t.slice(0, 120)}`);
  }
  return issues;
}

/** Insert (or replace) the generated CSP meta tag. Idempotent. */
export function applyCsp(html) {
  const cleaned = html.replace(new RegExp(`<meta [^>]*${META_MARKER}[^>]*/?>`, "g"), "");
  const meta = `<meta http-equiv="Content-Security-Policy" ${META_MARKER} content="${policy(inlineScripts(cleaned).map(sha256))}"/>`;
  // Must precede every script; place right after the charset meta (kept within the first 1024 bytes).
  const charset = cleaned.match(/<meta charset=["']?utf-8["']?\s*\/?>/i);
  if (charset) return cleaned.replace(charset[0], charset[0] + meta);
  const head = cleaned.match(/<head[^>]*>/i);
  if (!head) throw new Error("no <head> element");
  return cleaned.replace(head[0], head[0] + meta);
}
