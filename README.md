# vertexchaos-site

Source for [vertexchaos.com](https://vertexchaos.com): Next.js (static export) + Tailwind CSS v4, hosted on Cloudflare Pages. Dark-first design, no server runtime, FOSS dependencies only.

The repo also holds the business and agent docs under `docs/`, `prompts/` and the agent instruction files (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`).

## Quick start

```bash
nvm use            # Node 22 (see .nvmrc)
npm ci
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Static export to `dist/`, then `scripts/postbuild.mjs` adds the per-page CSP |
| `npm run preview` | Serves `dist/` with `wrangler pages dev` (same `_headers`, `_redirects`, 404 handling as production) on :8788 |
| `npm run lint` / `npm run typecheck` | ESLint (Next.js rules) / `tsc --noEmit` |
| `npm test` | Unit tests (Vitest): pricing data, form helpers, CSP generator |
| `npm run test:e2e` | Playwright against `wrangler pages dev`, desktop + mobile |
| `npm run check` | Everything above, in CI order |

E2E tests need a built `dist/`. In a sandbox with a preinstalled Chromium, set `PW_CHROMIUM=/path/to/chromium`; otherwise run `npx playwright install chromium` once.

## Layout

```text
app/                 routes (App Router): page.tsx = home, privacy/, not-found.tsx, sitemap.ts, robots.ts
  globals.css        design tokens (@theme) and base styles
components/          header (Radix Dialog mobile menu), footer, contact form, button, logo
lib/
  site.ts            brand, links, nav, Formspree id (no email addresses, no rates)
  services.ts        every package (single source of truth; no prices)
  blog.ts            loads content/blog/*.md at build time (frontmatter + marked)
  form.ts            contact form helpers
public/
  _headers           security + cache headers for Cloudflare Pages
  _redirects         legacy URL redirects
  og.png             social preview (regenerate: node scripts/og.mjs)
scripts/
  csp.mjs            per-page CSP generation (hashes inline scripts)
  postbuild.mjs      applies CSP to dist/**/*.html, fails on CSP-incompatible markup
tests/unit/          Vitest
tests/e2e/           Playwright
```

## Common edits

- **Change a package:** edit `lib/services.ts`. The packages section, contact form dropdown and JSON-LD read from it. Prices and rates are not stored in the code at all: everything in `lib/` ships in the public JS bundle, and a test scans `dist/` for prices and email addresses. Never rename an existing package `id` (it is used in `?service=` links).
- **Change contact details or nav:** `lib/site.ts`.
- **Add a page:** create `app/<route>/page.tsx` with a `metadata` export (title, description, `alternates.canonical`), add the route to `app/sitemap.ts`, remove any matching line in `public/_redirects`, add an E2E test.
- **Colors and fonts:** tokens in `app/globals.css`. The contrast ratios are listed there; re-check them if you change a color.

## Security model

- Static files only. No cookies, no server, no secrets in the repo.
- CSP: Next.js inlines a few bootstrap scripts per page. Instead of `'unsafe-inline'`, the build hashes each inline script and writes a per-page `<meta>` CSP (`script-src 'self' 'sha256-…'`). `frame-ancestors` and other header-only directives are in `public/_headers`. E2E tests fail on any CSP violation and verify that an injected script is blocked.
- Contact form posts to Formspree (`form-action` and `connect-src` allow only `formspree.io`), with a honeypot field. It also works without JavaScript.

## Deploy (Cloudflare Pages)

Git-connected project settings:

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION=22` |

Every branch push gets a preview URL; `main` deploys to production. CI (`.github/workflows/ci.yml`) runs lint, unit tests, build, typecheck and E2E on every PR.

Cloudflare Web Analytics is enabled on the zone (auto-injected, cookieless); the CSP allows `static.cloudflareinsights.com` for it.

## Docs and agents

- `docs/ai/PROJECT_INSTRUCTIONS.md`: canonical agent instructions (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md` point to it)
- `docs/project/decisions.md`: architecture decisions, including why Next.js and how the CSP works
- `docs/business/`: offer, pricing, delivery checklist
- **Add a blog post:** add `content/blog/<slug>.md` with JSON-valued frontmatter (`title`, `date` YYYY-MM-DD, `summary`, `tags`). It appears on `/blog`, in the sitemap and gets its own page. Never rename an existing slug: it is a public URL. Raw HTML in Markdown is dropped; write in company voice ("we").
