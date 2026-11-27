import { ArrowRight, BadgeCheck, Bot, CalendarClock, GitBranch, Plus, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { ContactForm } from "@/components/contact-form";
import { JsonLd } from "@/components/json-ld";
import { cn } from "@/lib/cn";
import { mailto, site } from "@/lib/site";
import { contactHref, offerCatalog, serviceCategories } from "@/lib/services";

/*
  Content rules for this page:
  - Every claim must be verifiable (Upwork profile, contracts, portfolio, CV).
  - Client names are never published; describe the client's type instead.
*/


const capabilities = [
  {
    icon: ShieldCheck,
    title: "Identity & Windows infrastructure",
    body: "Active Directory health, migration and remediation; Group Policy; Windows Server; Microsoft 365 and Entra ID security baselines.",
    points: ["AD assessments and cleanup", "Active Directory migrations", "Group Policy audit and automation", "Microsoft 365 security baseline"],
    span: true,
  },
  {
    icon: GitBranch,
    title: "Automation & DevOps",
    body: "PowerShell and Python automation, CI/CD pipelines, and infrastructure as code for Azure, AWS and on-premises estates.",
    points: ["GitHub Actions, Jenkins, Azure DevOps", "Terraform and Ansible", "VMware PowerCLI"],
  },
  {
    icon: Bot,
    title: "AI-assisted operations",
    body: "n8n and Claude workflows that triage, summarize and route operational work, plus AI-assisted audits of legacy applications.",
    points: ["Ticket and alert triage", "Legacy code assessment", "Claude Code enablement"],
  },
  {
    icon: CalendarClock,
    title: "Managed support",
    body: "A fixed number of hours each month for environments that need steady attention: health checks, license and backup reviews, and ongoing automation.",
    points: ["Monthly written report", "Standing automation budget", "Priority incident response"],
    span: true,
  },
];

// Real engagements (Upwork contracts, portfolio and owner-confirmed case studies). Anonymized.
type Work = { tag: string; title: string; body: string; stack: string[]; results?: string[]; span?: boolean };
const work: Work[] = [
  {
    tag: "Ongoing since 2024",
    span: true,
    title: "Active Directory maintenance for a U.S. independent pharmacy",
    body: "Ongoing Active Directory administration and maintenance for a small healthcare business, under a long-running retainer.",
    stack: ["Active Directory", "Windows Server"],
  },
  {
    tag: "Professional services firm",
    title: "Exchange to Microsoft 365 migration and tenant hardening",
    body: "Moved a 40-person firm off an end-of-life on-premises Exchange server, then hardened the tenant: legacy authentication blocked, Conditional Access, phased MFA rollout, Defender for Business baseline, and SPF, DKIM and DMARC.",
    results: ["Secure Score 34 → 71 in 30 days", "No mail lost during cutover", "MFA on all users within 72 hours"],
    stack: ["Microsoft 365", "Exchange Online", "Entra ID"],
  },
  {
    tag: "Multi-domain organization",
    title: "Active Directory consolidation",
    body: "Consolidated a forest grown through acquisitions into a single domain: full audit, FSMO migration plan, staged decommission of end-of-life domain controllers with DNS validation at each step, and a new OU structure.",
    results: ["AD object count reduced by 60%", "40+ redundant or conflicting GPOs removed", "Replication clean on a supported OS"],
    stack: ["Active Directory", "Group Policy", "PowerShell"],
  },
  {
    tag: "Portfolio",
    span: true,
    title: "Legacy PHP 5.6 application: security audit and rewrite",
    body: "A purpose-built scanner found 52 issues, 22 of them critical. Analysis ran on a copy in a sealed, read-only sandbox; the rewrite on PHP 8.3 and MySQL 8 closes all 13 reproduced exploits and passes 23 of 23 checks.",
    stack: ["PHP 8.3", "MySQL 8", "Docker", "Security"],
  },
  {
    tag: "Service business",
    title: "Support triage with n8n and Claude",
    body: "Pipeline that classifies incoming requests, drafts context-aware replies with Claude, and opens tickets with priority and draft attached. Low-confidence drafts go to a person; every AI-assisted action is logged.",
    results: ["Average response time 4 h → under 15 min", "80% of routine requests automated"],
    stack: ["n8n", "Claude API", "Python"],
  },
  {
    tag: "Software company",
    title: "Automated SFTP retrieval",
    body: "PowerShell script that retrieves a defined list of files from an SFTP server, replacing a manual download step.",
    stack: ["PowerShell", "SFTP"],
  },
  {
    tag: "Windows Server",
    title: "High-volume file transfer",
    body: "PowerShell tooling to move a large set of files on Windows Server, driven from an explicit file list.",
    stack: ["PowerShell", "Windows Server"],
  },
  {
    tag: "Document automation",
    title: "Word document automation in PowerShell",
    body: "Diagnosed and fixed a PowerShell script that modifies Word documents in bulk.",
    stack: ["PowerShell", "Office automation"],
  },
];

const career = [
  { org: "Global commercial-vehicle manufacturer, U.S.", roles: ["IT Infrastructure & Systems Architect IV (DevOps)", "IT Systems Engineer, Team Lead"] },
  { org: "Global commercial-vehicle manufacturer, Mexico", roles: ["Server Administrator"] },
  { org: "Microsoft (vendor)", roles: ["Support Analyst"] },
  { org: "INTERCALL de México", roles: ["Software Engineer"] },
  { org: "Grupo Bocar", roles: ["Systems Analyst"] },
];

const steps = [
  { title: "Scope", body: "You describe the environment and the problem. You receive a written scope with deliverables, timeline and a fixed quote." },
  { title: "Assess", body: "Read-only discovery first. Findings are documented before any change is proposed, so you can stop after the assessment." },
  { title: "Implement", body: "Changes are staged, tested first (-WhatIf, pilot OUs, non-production) and each one has a rollback plan." },
  { title: "Hand over", body: "Scripts go into your repository, with a runbook your team can operate without me." },
];

const faqs = [
  {
    q: "How are engagements priced?",
    a: "Every engagement is quoted in writing before work starts. Packages have a fixed quote; anything outside a package is estimated up front, so there are no surprise invoices.",
  },
  {
    q: "Do you need administrator access to our environment?",
    a: "Assessments start with read-only access wherever possible. Elevated access is requested only for approved changes, within an agreed change window, and can be revoked when the work is done.",
  },
  {
    q: "Can we hire you through Upwork?",
    a: "Yes. You can contract directly with Vertex Chaos LLC or through Upwork, whichever fits your procurement process.",
  },
  {
    q: "Do you work in Spanish?",
    a: "Yes. I'm a native speaker of both English and Spanish, and documentation can be delivered in either language.",
  },
  {
    q: "What happens after the engagement ends?",
    a: "You keep everything: reports, scripts and runbooks. Follow-on work is optional, either as a new package or a monthly support plan.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#business`,
      name: site.name,
      legalName: "Vertex Chaos LLC",
      url: site.url,
      email: site.email,
      description: site.description,
      areaServed: "US",
      founder: { "@id": `${site.url}/#person` },
      hasOfferCatalog: offerCatalog(),
    },
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.owner,
      jobTitle: site.title,
      worksFor: { "@id": `${site.url}/#business` },
      knowsLanguage: ["en", "es"],
      alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad del Valle de Atemajac" },
      sameAs: [site.links.linkedin, site.links.github, site.links.upwork],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

function SectionHeading({ id, kicker, title, intro }: { id: string; kicker: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs uppercase tracking-wider text-brand">{kicker}</p>
      <h2 id={id} className="mt-3 text-balance text-3xl font-medium tracking-tight text-fg sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-pretty text-lg leading-relaxed text-fg-muted">{intro}</p>}
    </div>
  );
}

const card = "rounded-xl border border-line bg-surface";
const label = "font-mono text-xs uppercase tracking-wider text-fg-subtle";

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-[-12rem] h-[28rem] w-[44rem] max-w-[120vw] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-center sm:px-6 sm:pt-28 md:pb-24">
          <a
            href={site.links.upwork}
            target="_blank"
            rel="noopener noreferrer"
            className="motion-safe:animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            <BadgeCheck size={14} className="text-brand" aria-hidden="true" />
            Top Rated on Upwork · 100% Job Success
            <ArrowRight size={12} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>

          <h1 className="motion-safe:animate-rise mx-auto mt-8 max-w-4xl text-balance text-5xl font-medium leading-[1.05] tracking-tight text-fg [animation-delay:60ms] sm:text-6xl md:text-7xl">
            Senior infrastructure engineering, <span className="text-brand">without the full-time hire.</span>
          </h1>

          <p className="motion-safe:animate-rise mx-auto mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-fg-muted [animation-delay:120ms] sm:text-xl">
            Vertex Chaos is the consulting practice of {site.owner}, a systems architect with 22+ years in enterprise
            Windows, Linux and cloud infrastructure. Active Directory, Microsoft 365, automation and CI/CD, delivered
            as fixed-scope engagements.
          </p>

          <div className="motion-safe:animate-rise mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:180ms] sm:flex-row">
            <ButtonLink href="#contact" size="lg" className="w-full sm:w-auto">
              Get in touch
            </ButtonLink>
            <ButtonLink href="#packages" size="lg" variant="secondary" className="w-full sm:w-auto">
              View packages
            </ButtonLink>
          </div>
        </div>

      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Services */}
        <section aria-labelledby="services-h" id="services" className="py-24">
          <SectionHeading
            id="services-h"
            kicker="Services"
            title="Infrastructure work, done to enterprise standards"
            intro="The same discipline used in large estates (change control, documentation, rollback plans) applied to small and mid-sized environments."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {capabilities.map((c) => (
              <article key={c.title} className={cn(card, "flex flex-col p-6 transition-colors hover:border-line-strong sm:p-7", c.span && "md:col-span-2")}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-brand">
                  <c.icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-xl font-medium text-fg">{c.title}</h3>
                <p className="mt-2 leading-relaxed text-fg-muted">{c.body}</p>
                <ul className={cn("mt-auto grid gap-x-6 pt-6 text-sm", c.span && "sm:grid-cols-2")}>
                  {c.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 border-t border-line py-2.5 text-fg">
                      <span className="h-1 w-1 shrink-0 rounded-full bg-fg-subtle" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Selected work */}
        <section aria-labelledby="work-h" id="work" className="border-t border-line py-24">
          <SectionHeading
            id="work-h"
            kicker="Selected work"
            title="Recent engagements"
            intro="From client engagements and published portfolio work. Client names and identifying details are withheld."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {work.map((w) => (
              <article key={w.title} className={cn(card, "flex flex-col p-6 sm:p-7", w.span && "md:col-span-2")}>
                <p className={label}>{w.tag}</p>
                <h3 className="mt-3 text-lg font-medium text-fg">{w.title}</h3>
                <p className="mt-2 text-pretty leading-relaxed text-fg-muted">{w.body}</p>
                {w.results && (
                  <ul className="mt-5 grid gap-2 text-sm" aria-label="Results">
                    {w.results.map((r) => (
                      <li key={r} className="flex items-start gap-2.5 text-fg">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                        {r}
                      </li>
                    ))}
                  </ul>
                )}
                <ul className="mt-auto flex flex-wrap gap-2 pt-5" aria-label="Technologies">
                  {w.stack.map((s) => (
                    <li key={s} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs text-fg-muted">{s}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section aria-labelledby="experience-h" id="experience" className="border-t border-line py-24">
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <div>
              <SectionHeading id="experience-h" kicker="Experience" title={site.owner} />
              <div className="mt-6 space-y-4 text-pretty leading-relaxed text-fg-muted">
                <p>
                  I spent most of my career inside large enterprises, most recently as an infrastructure and systems
                  architect at a global commercial-vehicle manufacturer, running Windows and Linux estates, Active Directory at
                  scale, virtualization and the automation around them.
                </p>
                <p>
                  Vertex Chaos brings that experience to organizations that don&apos;t have a dedicated infrastructure team,
                  as clearly scoped projects or ongoing support. I work in English and Spanish, from {site.location}.
                </p>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-4">
                {[
                  ["22+", "years in infrastructure"],
                  ["100%", "Upwork Job Success"],
                  ["EN / ES", "native in both"],
                  ["Top Rated", "on Upwork"],
                ].map(([v, k]) => (
                  <div key={k} className={cn(card, "p-4")}>
                    <dt className="sr-only">{k}</dt>
                    <dd>
                      <span className="block font-mono text-2xl font-medium text-fg">{v}</span>
                      <span className="mt-1 block text-sm text-fg-subtle" aria-hidden="true">{k}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-4">
              <div className={cn(card, "p-2")}>
                <h3 className={cn(label, "px-4 pb-2 pt-4")}>Career</h3>
                <ol>
                  {career.map((c) => (
                    <li key={c.org} className="border-t border-line px-4 py-4 first:border-t-0">
                      <p className="font-medium text-fg">{c.org}</p>
                      {c.roles.map((r) => (
                        <p key={r} className="mt-0.5 text-sm text-fg-muted">{r}</p>
                      ))}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className={cn(card, "p-6")}>
                  <h3 className={label}>Education</h3>
                  <p className="mt-3 font-medium text-fg">Bachelor of Engineering, Electronic Engineering</p>
                  <p className="mt-1 text-sm text-fg-muted">Universidad del Valle de Atemajac</p>
                </div>
                <div className={cn(card, "p-6")}>
                  <h3 className={label}>Certification</h3>
                  <p className="mt-3 font-medium text-fg">Microsoft Azure Fundamentals</p>
                  <p className="mt-1 text-sm text-fg-muted">AZ-900, 2025</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Process */}
        <section aria-labelledby="process-h" id="process" className="border-t border-line py-24">
          <SectionHeading
            id="process-h"
            kicker="Engagement model"
            title="How a project runs"
            intro="Every engagement follows the same four stages, whatever its size."
          />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className={cn(card, "p-6")}>
                <span className="font-mono text-xs text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-medium text-fg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Packages */}
        <section aria-labelledby="packages-h" id="packages" className="border-t border-line py-24">
          <SectionHeading
            id="packages-h"
            kicker="Packages"
            title="Defined scope, defined deliverables"
            intro="Each package has a fixed scope and a written deliverable. Request a quote, or describe something that doesn't fit and I'll scope it."
          />
          <div className="mt-12 space-y-12">
            {serviceCategories.map((cat) => (
              <div key={cat.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-medium text-fg">{cat.title}</h3>
                  <p className="text-sm text-fg-subtle">{cat.tagline}</p>
                </div>
                <ul className="mt-5 overflow-hidden rounded-xl border border-line">
                  {cat.packages.map((p) => (
                    <li
                      key={p.id}
                      id={p.id}
                      className="grid gap-3 border-b border-line bg-surface p-5 last:border-b-0 sm:p-6 md:grid-cols-[15rem_1fr_auto] md:items-start md:gap-8"
                    >
                      <div>
                        <h4 className="font-medium text-fg">{p.title}</h4>
                        {p.meta && <p className="mt-1 font-mono text-sm text-fg-subtle">{p.meta}</p>}
                      </div>
                      <p className="text-sm leading-relaxed text-fg-muted">{p.body}</p>
                      <ButtonLink
                        href={contactHref(p.id)}
                        variant="secondary"
                        size="sm"
                        className="justify-self-start"
                        aria-label={`${cat.cta}: ${p.title}`}
                      >
                        {cat.cta}
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-h" id="faq" className="border-t border-line py-24">
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <SectionHeading id="faq-h" kicker="FAQ" title="Common questions" />
            {/* Native <details>: accessible and works without JavaScript. */}
            <div className={cn(card, "divide-y divide-line")}>
              {faqs.map((f) => (
                <details key={f.q} className="group px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-fg [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus size={18} className="shrink-0 text-fg-subtle transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 text-pretty leading-relaxed text-fg-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section aria-labelledby="contact-h" id="contact" className="border-t border-line py-24">
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <div>
              <SectionHeading
                id="contact-h"
                kicker="Contact"
                title="Start with a short description"
                intro="Outline your environment and what you need. You'll get a reply by email with a recommended package or a scoped quote."
              />
              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className={label}>Email</dt>
                  <dd className="mt-1">
                    <a href={mailto} className="font-mono text-fg hover:text-brand">{site.email}</a>
                  </dd>
                </div>
                <div>
                  <dt className={label}>Helpful details</dt>
                  <dd className="mt-1 text-fg-muted">On-premises, hybrid or cloud; approximate user and server count; the main problem; any deadline.</dd>
                </div>
                <div>
                  <dt className={label}>Also on</dt>
                  <dd className="mt-1 flex gap-4">
                    <a href={site.links.upwork} target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-fg">Upwork</a>
                    <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-fg">LinkedIn</a>
                    <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-fg">GitHub</a>
                  </dd>
                </div>
              </dl>
            </div>
            <div className={cn(card, "p-6 sm:p-8")}>
              <ContactForm />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
