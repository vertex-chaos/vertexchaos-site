# Graph Report - vertexchaos-site  (2026-11-27)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 239 nodes · 374 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 39,695 input · 174 output

## Graph Freshness
- Built from commit: `453ed7c3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Runtime Dependencies & Lint
- Home Page Components
- Root Layout & Metadata
- CI Verify Workflow
- CSP Postbuild Script
- TypeScript Configuration
- Dependabot Updates
- Automation Smoke Workflow
- Playwright E2E Tests
- NPM Scripts
- PostCSS Config

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `site` - 10 edges
3. `Home()` - 9 edges
4. `ButtonLink()` - 9 edges
5. `ContactForm()` - 9 edges
6. `formatPrice()` - 9 edges
7. `@playwright/test` - 9 edges
8. `scripts` - 9 edges
9. `next` - 8 edges
10. `cn()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `NotFound()` --calls--> `ButtonLink()`  [EXTRACTED]
  app/not-found.tsx → components/button.tsx
- `Home()` --calls--> `ButtonLink()`  [EXTRACTED]
  app/page.tsx → components/button.tsx
- `Home()` --calls--> `ContactForm()`  [EXTRACTED]
  app/page.tsx → components/contact-form.tsx
- `Home()` --calls--> `JsonLd()`  [EXTRACTED]
  app/page.tsx → components/json-ld.tsx
- `Home()` --calls--> `cn()`  [EXTRACTED]
  app/page.tsx → lib/cn.ts

## Import Cycles
- None detected.

## Communities (12 total, 2 thin omitted)

### Community 0 - "Runtime Dependencies & Lint"
Cohesion: 0.06
Nodes (45): config, dependencies, class-variance-authority@0.7.1, clsx@2.1.1, geist@1.9.2, lucide-react@1.82.0, next@16.4.6, @radix-ui/react-dialog@1.3.1 (+37 more)

### Community 1 - "Home Page Components"
Cohesion: 0.11
Nodes (31): metadata, NotFound(), categoryIcon, facts, Home(), jsonLd, lowestPrice, results (+23 more)

### Community 2 - "Root Layout & Metadata"
Cohesion: 0.13
Nodes (15): metadata, RootLayout(), viewport, metadata, dynamic, dynamic, routes, Logo() (+7 more)

### Community 3 - "CI Verify Workflow"
Cohesion: 0.08
Nodes (25): concurrency, cancel-in-progress, group, jobs, verify, name, on, pull_request (+17 more)

### Community 4 - "CSP Postbuild Script"
Cohesion: 0.14
Nodes (12): vitest@5.1.2, vitest, applyCsp(), EXECUTABLE_TYPES, inlineScripts(), lint(), META_MARKER, policy() (+4 more)

### Community 5 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "Dependabot Updates"
Cohesion: 0.13
Nodes (14): minor-and-patch, next-react, testing, update-types, patterns, interval, patterns, updates (+6 more)

### Community 7 - "Automation Smoke Workflow"
Cohesion: 0.13
Nodes (14): jobs, smoke, name, on, workflow_dispatch, permissions, contents, runs-on (+6 more)

### Community 8 - "Playwright E2E Tests"
Cohesion: 0.27
Nodes (5): @axe-core/playwright@4.14.1, @axe-core/playwright, @playwright/test, SECTIONS, watchConsole()

### Community 9 - "NPM Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check, dev, lint, preview, test, test:e2e (+1 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `CSP Postbuild Script` to `Runtime Dependencies & Lint`, `Home Page Components`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `Runtime Dependencies & Lint` be split into smaller, more focused modules?**
  _Cohesion score 0.058279370952821465 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `Playwright E2E Tests` to `Runtime Dependencies & Lint`, `CSP Postbuild Script`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `Home Page Components` be split into smaller, more focused modules?**
  _Cohesion score 0.11219512195121951 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Root Layout & Metadata` to `Runtime Dependencies & Lint`, `Home Page Components`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `Root Layout & Metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.1349206349206349 - nodes in this community are weakly interconnected._
- **Should `CI Verify Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._