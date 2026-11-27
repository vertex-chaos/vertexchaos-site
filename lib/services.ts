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
    title: "Identity & Windows Infrastructure",
    tagline: "Fixed-scope assessments and remediation. Written deliverables, no mandatory meetings.",
    summary:
      "Assessment, remediation and migration of Active Directory, Group Policy, Windows Server and Microsoft 365 environments.",
    cta: "Get started",
    packages: [
      {
        id: "ad-health-check",
        title: "Active Directory Health Assessment",
        price: 199,
        meta: "2 days",
        body: "Review of replication, DNS, FSMO placement, stale accounts, privileged group membership and GPO conflicts. Delivered as a written report with prioritized remediation steps.",
        tags: ["Active Directory", "PowerShell", "Windows Server"],
      },
      {
        id: "gpo-audit",
        title: "Group Policy Audit",
        price: 299,
        meta: "3 days",
        body: "Every Group Policy Object reviewed for redundancy, conflicts and gaps against security baselines. Each finding includes a recommendation to fix or formally accept.",
        tags: ["GPO", "Active Directory", "Security"],
      },
      {
        id: "ad-cleanup-sprint",
        title: "Active Directory Remediation",
        price: 499,
        meta: "5 days",
        body: "Stale object removal, account lifecycle corrections and OU restructuring, executed in stages with a rollback plan and a change log.",
        tags: ["Active Directory", "PowerShell", "Cleanup"],
      },
      {
        id: "print-server-consolidation",
        title: "Print Server Consolidation",
        price: 599,
        meta: "1 week",
        body: "Print queues migrated to a single maintained server, drivers standardized, and the final configuration documented in a handover runbook.",
        tags: ["Windows Server", "Print Services", "Migration"],
      },
      {
        id: "m365-security-hardening",
        title: "Microsoft 365 Security Baseline",
        price: 799,
        meta: "1 week",
        body: "Conditional Access baseline, MFA enforcement, Defender for Business configuration and Secure Score improvement. For tenants with 10 or more users.",
        tags: ["M365", "Entra ID", "Security", "Intune"],
      },
    ],
  },
  {
    id: "ai-automation",
    title: "Automation & AI Workflows",
    tagline: "Built on the systems you already run, documented and handed over.",
    summary:
      "Workflow automation with n8n, Python and the Claude API: intake, classification, routing and reporting, with a person in the loop where it matters.",
    cta: "Get started",
    packages: [
      {
        id: "ai-workflow-integration",
        title: "AI Workflow Integration",
        price: 500,
        from: true,
        body: "A language model added to one existing operational process through n8n: classify incoming work, summarize it, route it and draft responses for review.",
        tags: ["n8n", "Claude API", "Python", "Automation"],
      },
      {
        id: "n8n-workflow",
        title: "n8n Workflow Development",
        price: 300,
        from: true,
        body: "New workflows or repair of existing ones: API integrations, webhook triggers, error handling and retries, delivered with documentation.",
        tags: ["n8n", "API Integration", "Automation"],
      },
      {
        id: "claude-code-optimization",
        title: "Claude Code Setup Review",
        price: 150,
        from: true,
        body: "Review of CLAUDE.md, prompts, MCP configuration and repository workflow, with the highest-impact changes identified and applied in one session.",
        tags: ["Claude Code", "Prompt Engineering", "AI Workflows"],
      },
    ],
  },
  {
    id: "retainers",
    title: "Managed Support",
    tagline: "Monthly hours for ongoing care. The first month establishes a baseline. Cancel anytime.",
    summary:
      "Recurring health checks, license and backup reviews, and a standing automation budget for environments that need steady attention.",
    cta: "Start a retainer",
    packages: [
      {
        id: "retainer-maintenance",
        title: "Maintenance Retainer",
        price: 425,
        period: "month",
        meta: "~4 hrs/month",
        body: "Monthly Active Directory health check, Microsoft 365 license review, backup verification and one automation task, with a written report.",
      },
      {
        id: "retainer-active",
        title: "Active Retainer",
        price: 825,
        period: "month",
        meta: "~8 hrs/month",
        body: "Everything in Maintenance, plus two automation tasks and one documentation deliverable each month.",
      },
      {
        id: "retainer-intensive",
        title: "Intensive Retainer",
        price: 1600,
        period: "month",
        meta: "~16 hrs/month",
        body: "Ongoing automation work, full health checks, runbook authoring and priority response for incidents.",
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
