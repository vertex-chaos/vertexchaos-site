// Single source of truth for service packages.
// Drives the home page services grid, the packages section, the contact form
// <select>, and the JSON-LD OfferCatalog. This file ships in the public JS bundle:
// never add prices or rates here (they are quoted per engagement; a test scans dist/).

export interface ServicePackage {
  /** Stable id; used in ?service=<id> links and the contact form. Never rename a live id. */
  id: string;
  title: string;
  /** Secondary line under the title (delivery time or included hours). */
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
    cta: "Request a quote",
    packages: [
      {
        id: "ad-health-check",
        title: "Active Directory Health Assessment",
        meta: "2 days",
        body: "Review of replication, DNS, FSMO placement, stale accounts, privileged group membership and GPO conflicts. Delivered as a written report with prioritized remediation steps.",
        tags: ["Active Directory", "PowerShell", "Windows Server"],
      },
      {
        id: "gpo-audit",
        title: "Group Policy Audit",
        meta: "3 days",
        body: "Every Group Policy Object reviewed for redundancy, conflicts and gaps against security baselines. Each finding includes a recommendation to fix or formally accept.",
        tags: ["GPO", "Active Directory", "Security"],
      },
      {
        id: "ad-cleanup-sprint",
        title: "Active Directory Remediation",
        meta: "5 days",
        body: "Stale object removal, account lifecycle corrections and OU restructuring, executed in stages with a rollback plan and a change log.",
        tags: ["Active Directory", "PowerShell", "Cleanup"],
      },
      {
        id: "print-server-consolidation",
        title: "Print Server Consolidation",
        meta: "1 week",
        body: "Print queues migrated to a single maintained server, drivers standardized, and the final configuration documented in a handover runbook.",
        tags: ["Windows Server", "Print Services", "Migration"],
      },
      {
        id: "m365-security-hardening",
        title: "Microsoft 365 Security Baseline",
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
    cta: "Request a quote",
    packages: [
      {
        id: "ai-workflow-integration",
        title: "AI Workflow Integration",
        body: "A language model added to one existing operational process through n8n: classify incoming work, summarize it, route it and draft responses for review.",
        tags: ["n8n", "Claude API", "Python", "Automation"],
      },
      {
        id: "n8n-workflow",
        title: "n8n Workflow Development",
        body: "New workflows or repair of existing ones: API integrations, webhook triggers, error handling and retries, delivered with documentation.",
        tags: ["n8n", "API Integration", "Automation"],
      },
      {
        id: "claude-code-optimization",
        title: "Claude Code Setup Review",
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
    cta: "Request a quote",
    packages: [
      {
        id: "retainer-maintenance",
        title: "Maintenance Retainer",
        meta: "~4 hrs/month",
        body: "Monthly Active Directory health check, Microsoft 365 license review, backup verification and one automation task, with a written report.",
      },
      {
        id: "retainer-active",
        title: "Active Retainer",
        meta: "~8 hrs/month",
        body: "Everything in Maintenance, plus two automation tasks and one documentation deliverable each month.",
      },
      {
        id: "retainer-intensive",
        title: "Intensive Retainer",
        meta: "~16 hrs/month",
        body: "Ongoing automation work, full health checks, runbook authoring and priority response for incidents.",
      },
    ],
  },
];

export const allPackages: ServicePackage[] = serviceCategories.flatMap((c) => c.packages);

export function contactHref(id: string): string {
  return `/?service=${encodeURIComponent(id)}#contact`;
}

/** schema.org OfferCatalog from the same data. Prices are deliberately omitted: they are not shown on the site. */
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
        url: `https://vertexchaos.com/#${p.id}`,
      })),
    })),
  };
}
