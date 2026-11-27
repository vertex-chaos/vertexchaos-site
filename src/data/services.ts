// Single source of truth for packages and prices.
// Drives: home "What I do" cards, /services, the contact form <select>,
// and the JSON-LD OfferCatalog.

export interface ServicePackage {
  /** Stable id; used in /contact?service=<id> and the contact form. */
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
  icon: string;
  /** Tags shown on the home page card. */
  homeTags: string[];
  /** Label for the per-package CTA on /services. */
  cta: string;
  packages: ServicePackage[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "infrastructure",
    title: "Infrastructure & Active Directory",
    tagline: "Fixed-price. Delivered async. No mandatory calls.",
    summary:
      "AD health checks, GPO audits, cleanup sprints, print server consolidation, and M365 security hardening.",
    icon: "⚙️",
    homeTags: ["Active Directory", "GPO", "Windows Server", "M365"],
    cta: "Get started →",
    packages: [
      {
        id: "ad-health-check",
        title: "AD Health Check + Triage Report",
        price: 199,
        meta: "2 days",
        body: "Stale accounts, group membership anomalies, replication status, DNS gaps, GPO conflicts. Written report with prioritized remediation steps.",
        tags: ["Active Directory", "PowerShell", "Windows Server"],
      },
      {
        id: "gpo-audit",
        title: "GPO Audit + Recommendations",
        price: 299,
        meta: "3 days",
        body: "Full audit of Group Policy Objects — redundant policies, conflicting settings, security baseline gaps. Documented findings with fix-or-accept guidance.",
        tags: ["GPO", "Active Directory", "Security"],
      },
      {
        id: "ad-cleanup-sprint",
        title: "AD Cleanup Sprint",
        price: 499,
        meta: "5 days",
        body: "Stale object removal, account lifecycle fixes, OU restructuring, and documentation of what was done. Safe, staged, with a rollback plan.",
        tags: ["Active Directory", "PowerShell", "Cleanup"],
      },
      {
        id: "print-server-consolidation",
        title: "Print Server Consolidation",
        price: 599,
        meta: "1 week",
        body: "Migrate printers to a clean server, fix driver chaos, document the final state. One-time project with handoff runbook.",
        tags: ["Windows Server", "Print Services", "Migration"],
      },
      {
        id: "m365-security-hardening",
        title: "M365 Security Hardening",
        price: 799,
        meta: "1 week",
        body: "Conditional access baseline, MFA enforcement, Defender for Business config, Secure Score improvement. 10-user environments and up.",
        tags: ["M365", "Entra ID", "Security", "Intune"],
      },
    ],
  },
  {
    id: "ai-automation",
    title: "AI & Workflow Automation",
    tagline: "n8n, Claude API, Python. Built for your stack, not a demo.",
    summary:
      "Claude and n8n wired into your existing ops pipeline: classify, summarize, route, draft. Plus Claude Code setup reviews.",
    icon: "🤖",
    homeTags: ["n8n", "Claude API", "Python", "Workflows"],
    cta: "Get started →",
    packages: [
      {
        id: "ai-workflow-integration",
        title: "AI Workflow Integration",
        price: 500,
        from: true,
        body: "Wire Claude, GPT, or open-source models into your existing ops pipeline using n8n. Summarize, classify, route, or draft — built to your workflow, not a generic chatbot.",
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
        body: "Review your current Claude setup — CLAUDE.md, prompts, MCP config, workflow structure — and show you the highest-leverage changes in a single session.",
        tags: ["Claude Code", "Prompt Engineering", "AI Workflows"],
      },
    ],
  },
  {
    id: "retainers",
    title: "Monthly Retainers",
    tagline: "Regular eyes on your environment. Cancel anytime. First month is always a baseline month.",
    summary:
      "Recurring AD and M365 health checks, backup reviews, and automation tasks. Async updates, no mandatory calls.",
    icon: "🔁",
    homeTags: ["Health checks", "Automation", "Runbooks"],
    cta: "Start a retainer →",
    packages: [
      {
        id: "retainer-maintenance",
        title: "Maintenance Retainer",
        price: 425,
        period: "month",
        meta: "~4 hrs/month",
        body: "Monthly AD health check, M365 license audit, backup job review, one automation task. Async updates, no mandatory calls.",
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
        body: "Ongoing automation projects, full health checks, runbook writing, and a direct line when something breaks quietly.",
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
  const min = c.packages.reduce((a, b) => (b.price < a.price ? b : a));
  return `from ${formatPrice({ price: min.price, period: min.period })}`;
}

export function contactHref(id: string): string {
  return `/contact?service=${encodeURIComponent(id)}`;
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
        url: `https://vertexchaos.com/services#${p.id}`,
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
