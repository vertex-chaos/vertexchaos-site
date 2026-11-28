# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Read and follow:
- `docs/ai/PROJECT_INSTRUCTIONS.md` — primary source of truth for mission, behavior, and working style

## Claude-Specific Rules

- Treat `docs/ai/PROJECT_INSTRUCTIONS.md` as the primary source of truth.
- Inspect current repository structure before making changes.
- Prefer minimal, coherent edits.
- Do not remove existing working features unless explicitly instructed.
- For architecture work, explicitly identify current state, target state, tradeoffs, failure modes, and migration steps.
- For async workflows, check queue semantics, idempotency, retries, and ownership.
- State assumptions clearly instead of pretending certainty.

## Commands

```bash
npm ci               # install (Node 22, see .nvmrc)
npm run dev          # dev server (http://localhost:3000)
npm run build        # static export to dist/ + per-page CSP (scripts/postbuild.mjs)
npm run preview      # wrangler pages dev dist (production-like: _headers, _redirects, 404)
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit (run after build; next-env.d.ts is generated)
npm test             # Vitest unit tests
npm run test:e2e     # Playwright E2E against wrangler; needs dist/. Set PW_CHROMIUM if a browser is preinstalled.
```

## Architecture

**Stack:** Next.js App Router with `output: "export"` (fully static, `distDir: "dist"`), React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Radix primitives, Geist fonts, lucide icons. FOSS dependencies only.

**Single sources of truth:** `lib/site.ts` (brand, nav, links, Formspree id) and `lib/services.ts` (all packages; drives services grid, packages section, contact form, JSON-LD). Both ship in the public JS bundle: never add prices, rates or email addresses. No email address may be published on vertexchaos.com (pages, mailto links, JSON-LD or JS bundles) without the owner's approval; if one is approved, use hello@vertexchaos.com. automation@vertexchaos.com stays in backend use only (CI git committer, Formspree notifications). The brand is written lowercase: "vertex chaos", never "Vertex Chaos".

**Design tokens:** `app/globals.css` `@theme` (dark-first; `bg-bg`, `bg-surface`, `border-line`, `text-fg`, `text-fg-muted`, `text-brand`, ...). Use tokens, not raw palette colors.

**CSP:** `scripts/postbuild.mjs` hashes each page's inline scripts into a `<meta>` CSP. Never add `'unsafe-inline'`/`'unsafe-eval'`, inline event handlers or `javascript:` URLs (the build fails). Header-only directives live in `public/_headers`.

**Routing:** `trailingSlash: false`; Cloudflare Pages serves `privacy.html` at `/privacy` and 308-redirects `/privacy/`. Internal links must not have trailing slashes. Legacy URLs are in `public/_redirects`.

**Testing:** any user-visible change needs an E2E test in `tests/e2e/`. Run the full suite before pushing.

## Docs / Business Files

`docs/` contains architecture notes, business packaging, and project planning files. These are human- and agent-readable assets, not served by the site. When the user approves copy changes, apply them to `lib/site.ts`, `lib/services.ts` and `app/page.tsx`.

## Deployment

Static build to Cloudflare Pages (`vertexchaos.com`). Build command `npm run build`, output `dist`, `NODE_VERSION=22`. No server runtime: never add API routes, middleware, `next/image` optimization, ISR or anything that needs a server.
