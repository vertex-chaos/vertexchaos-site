// Single source of truth for packages and prices.
// Drives the home page services grid, the pricing section, the contact form
// <select>, and the JSON-LD OfferCatalog. Change prices here only.

export interface ServicePackage {
  /** Stable id; used in ?service=<id> links and the contact form. Never rename a live id. */
  id: string;
  title: string;
  /** Lowest price in USD (the "from" price when `from` is true). */
  price: number;
  /** Price is a starting point, not fixed. */
  from?: boolean;
  /** Billing period for recurring packages. */
  period?: "month";
  /** Secondary line under the price (delivery time or included hours). */
  meta?: string;
  body: string;
  tags?: string[];
}

export interface ServiceCategory {
  id: string;
  title: string;
  /** One-line description shown under the section heading on /services. */
  tagline: string;
  /** Short summary used on the home page card. */
  summary: string;
  /** Label for the per-package CTA on /services. */
  cta: string;
  packages: ServicePackage[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "infrastructure",
    title: "Infrastructure & Active Directory",
    tagline: "Fixed price, fixed deliverables. Work happens async; calls are optional.",
    summary:
      "Audits, cleanups and migrations for Active Directory, Group Policy, print servers and Microsoft 365.",
    cta: "Get started",
    packages: [
      {
        id: "ad-health-check",
        title: "AD Health Check + Triage Report",
        price: 199,
        meta: "2 days",
        body: "Stale accounts, group membership anomalies, replication status, DNS gaps and GPO conflicts, written up as a prioritized fix list.",
        tags: ["Active Directory", "PowerShell", "Windows Server"],
      },
      {
        id: "gpo-audit",
        title: "GPO Audit + Recommendations",
        price: 299,
        meta: "3 days",
        body: "Every GPO reviewed for redundant policies, conflicting settings and security baseline gaps. Each finding comes with a fix-or-accept recommendation.",
        tags: ["GPO", "Active Directory", "Security"],
      },
      {
        id: "ad-cleanup-sprint",
        title: "AD Cleanup Sprint",
        price: 499,
        meta: "5 days",
        body: "Stale object removal, account lifecycle fixes and OU restructuring, staged with a rollback plan and a written record of every change.",
        tags: ["Active Directory", "PowerShell", "Cleanup"],
      },
      {
        id: "print-server-consolidation",
        title: "Print Server Consolidation",
        price: 599,
        meta: "1 week",
        body: "Printers moved to one clean server, drivers standardized, final state documented in a handoff runbook.",
        tags: ["Windows Server", "Print Services", "Migration"],
      },
      {
        id: "m365-security-hardening",
        title: "M365 Security Hardening",
        price: 799,
        meta: "1 week",
        body: "Conditional Access baseline, MFA enforcement, Defender for Business configuration and Secure Score improvement. For tenants with 10 or more users.",
        tags: ["M365", "Entra ID", "Security", "Intune"],
      },
    ],
  },
  {
    id: "ai-automation",
    title: "AI & Workflow Automation",
    tagline: "n8n, the Claude API and Python, connected to the systems you already run.",
    summary:
      "n8n workflows that triage, summarize and route tickets, alerts and email with Claude, plus reviews of Claude Code setups.",
    cta: "Get started",
    packages: [
      {
        id: "ai-workflow-integration",
        title: "AI Workflow Integration",
        price: 500,
        from: true,
        body: "Claude (or another model) added to an existing ops process through n8n: classify incoming work, summarize it, route it, draft replies. Scoped to one workflow at a time.",
        tags: ["n8n", "Claude API", "Python", "Automation"],
      },
      {
        id: "n8n-workflow",
        title: "n8n Workflow Build or Fix",
        price: 300,
        from: true,
        body: "Build a new automation workflow from scratch or debug an existing one. API integrations, webhook triggers, error handling, documented delivery.",
        tags: ["n8n", "API Integration", "Automation"],
      },
      {
        id: "claude-code-optimization",
        title: "Claude Code Optimization",
        price: 150,
        from: true,
        body: "A review of your Claude Code setup (CLAUDE.md, prompts, MCP config, workflow structure) with the highest-impact changes, delivered in one session.",
        tags: ["Claude Code", "Prompt Engineering", "AI Workflows"],
      },
    ],
  },
  {
    id: "retainers",
    title: "Monthly Retainers",
    tagline: "A set number of hours each month. The first month is a baseline audit. Cancel anytime.",
    summary:
      "Monthly AD and M365 health checks, backup reviews and a standing automation budget.",
    cta: "Start a retainer",
    packages: [
      {
        id: "retainer-maintenance",
        title: "Maintenance Retainer",
        price: 425,
        period: "month",
        meta: "~4 hrs/month",
        body: "Monthly AD health check, M365 license audit, backup job review and one automation task, reported in writing.",
      },
      {
        id: "retainer-active",
        title: "Active Retainer",
        price: 825,
        period: "month",
        meta: "~8 hrs/month",
        body: "Everything in Maintenance plus two automation tasks and one documentation deliverable per month.",
      },
      {
        id: "retainer-intensive",
        title: "Intensive Retainer",
        price: 1600,
        period: "month",
        meta: "~16 hrs/month",
        body: "Ongoing automation projects, full health checks, runbook writing, and priority response when something breaks.",
      },
    ],
  },
];

export const allPackages: ServicePackage[] = serviceCategories.flatMap((c) => c.packages);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** "$199", "from $500", "$425/mo" */
export function formatPrice(p: Pick<ServicePackage, "price" | "from" | "period">): string {
  const base = usd(p.price) + (p.period === "month" ? "/mo" : "");
  return p.from ? `from ${base}` : base;
}

/** Lowest price in a category, formatted as "from $X" (with /mo when recurring). */
export function categoryFromPrice(c: ServiceCategory): string {
  if (c.packages.length === 0) throw new Error(`Category "${c.id}" has no packages`);
  const min = c.packages.reduce((a, b) => (b.price < a.price ? b : a));
  return `from ${formatPrice({ price: min.price, period: min.period })}`;
}

export function contactHref(id: string): string {
  return `/?service=${encodeURIComponent(id)}#contact`;
}

/** schema.org OfferCatalog built from the same data. */
export function offerCatalog() {
  return {
    "@type": "OfferCatalog",
    name: "IT Infrastructure & Automation Services",
    itemListElement: serviceCategories.map((c) => ({
      "@type": "OfferCatalog",
      name: c.title,
      itemListElement: c.packages.map((p) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: p.title, description: p.body },
        url: `https://vertexchaos.com/#pricing`,
        priceCurrency: "USD",
        ...(p.period === "month"
          ? {
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: p.price,
                priceCurrency: "USD",
                unitCode: "MON",
                billingDuration: "P1M",
              },
            }
          : p.from
            ? {
                priceSpecification: {
                  "@type": "PriceSpecification",
                  minPrice: p.price,
                  priceCurrency: "USD",
                },
              }
            : { price: p.price }),
      })),
    })),
  };
}
