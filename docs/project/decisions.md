# Decisions

- Active project repo is `vertexchaos-site`
- Do not split into a separate template repo yet
- Repo acts as both public site source and internal delivery template
- Keep documentation-first until homepage and service copy are approved
## 2026-11-27: Rebuild the site on Next.js (static export)

- **Current state:** Astro 5 + Tailwind v4, generic light design.
- **Target state:** Next.js App Router with `output: "export"`, Tailwind v4, Radix primitives, Geist fonts, dark-first design. Still a fully static build in `dist/` on Cloudflare Pages; no server, no edge functions.
- **Why:** owner wants a dark, Supabase-style design. The React ecosystem (Radix, shadcn-style components) gives accessible interactive primitives without writing them from scratch.
- **Constraint:** FOSS only. Every dependency is MIT, Apache-2.0, ISC, MPL-2.0 or OFL.
- **Tradeoff:** Next.js inlines bootstrap scripts, which a strict CSP blocks. `scripts/postbuild.mjs` hashes each page's inline scripts into a per-page `<meta>` CSP; `public/_headers` carries the directives meta CSP can't (`frame-ancestors`). No `'unsafe-inline'` for scripts.
- **Failure modes:** a Next.js upgrade that changes inline script output is handled automatically (hashes are recomputed per build); inline event handlers or `javascript:` URLs fail the build. E2E tests fail on any CSP violation.
- **Migration:** home + privacy + 404 first (`claude/redesign-nextjs`); services, work, blog, about pages to follow. Old URLs (`/services`, `/work/*`, `/blog/*`, `/about`, `/contact`) need either new pages or `_redirects` entries before this replaces production.
