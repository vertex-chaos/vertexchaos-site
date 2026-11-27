import { ArrowRight, CalendarClock, FileText, Server, Workflow } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { ContactForm } from "@/components/contact-form";
import { JsonLd } from "@/components/json-ld";
import { cn } from "@/lib/cn";
import { mailto, site } from "@/lib/site";
import { categoryFromPrice, contactHref, formatPrice, offerCatalog, serviceCategories } from "@/lib/services";

const lowestPrice = Math.min(...serviceCategories.flatMap((c) => c.packages.map((p) => p.price)));

const stack = ["Active Directory", "Entra ID", "Microsoft 365", "Windows Server", "PowerShell", "Python", "n8n", "Claude API"];

const categoryIcon = { infrastructure: Server, "ai-automation": Workflow, retainers: CalendarClock } as const;

// Sourced from the published case studies. Keep numbers real.
const results = [
  {
    value: "−60%",
    label: "AD object count",
    body: "Collapsed a multi-domain forest into one clean domain and retired end-of-life domain controllers.",
  },
  {
    value: "34 → 71",
    label: "Microsoft Secure Score, 30 days",
    body: "Moved a 40-person firm off on-prem Exchange with no mail lost, then locked the tenant down.",
  },
  {
    value: "4 h → 15 min",
    label: "Average first response",
    body: "n8n and Claude classify support requests and draft replies for a person to approve.",
  },
];

const steps = [
  { title: "Scope", body: "You describe the problem. I reply with what I'd do, what you get at the end, and a fixed price." },
  { title: "Audit", body: "I look before I touch anything. The findings come to you in writing, so you can stop there." },
  { title: "Change", body: "Small, reversible steps, tested with -WhatIf or in a staging OU first, each with a rollback plan." },
  { title: "Hand over", body: "Scripts go in your repo and the runbook explains how to run them without me." },
];

const facts = [
  ["Experience", "22 years in enterprise Windows infrastructure"],
  ["Track record", "100% Job Success Score on Upwork"],
  ["Based in", `${site.location}; works remote and async`],
  ["Languages", "English and Spanish"],
  ["Outside a package", `${site.rate}, quoted up front`],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  email: site.email,
  description: site.description,
  areaServed: "US",
  priceRange: `$${lowestPrice}+`,
  founder: {
    "@type": "Person",
    name: site.owner,
    jobTitle: "IT Infrastructure & Automation Engineer",
    knowsLanguage: ["en", "es"],
    sameAs: [site.links.linkedin, site.links.github],
  },
  hasOfferCatalog: offerCatalog(),
};

function SectionHeading({ kicker, title, intro, id }: { kicker: string; title: string; intro?: string; id: string }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs uppercase tracking-wider text-brand">{kicker}</p>
      <h2 id={id} className="mt-3 text-3xl font-medium tracking-tight text-fg sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-fg-muted">{intro}</p>}
    </div>
  );
}

const card = "rounded-xl border border-line bg-surface transition-colors hover:border-line-strong";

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
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-center sm:px-6 sm:pt-28 md:pb-28">
          <a
            href="#pricing"
            className="motion-safe:animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            <span className="rounded-full bg-brand/15 px-1.5 py-0.5 font-mono text-[11px] text-brand">Pricing</span>
            Fixed-price packages from ${lowestPrice}
            <ArrowRight size={12} aria-hidden="true" />
          </a>

          <h1 className="motion-safe:animate-rise mx-auto mt-8 max-w-4xl text-balance text-5xl font-medium leading-[1.05] tracking-tight text-fg [animation-delay:60ms] sm:text-6xl md:text-7xl">
            Fix it once.
            <br />
            <span className="text-brand">Automate it for good.</span>
          </h1>

          <p className="motion-safe:animate-rise mx-auto mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-fg-muted [animation-delay:120ms] sm:text-xl">
            I&apos;m {site.owner}, an infrastructure engineer with 22 years in enterprise Windows environments.
            I take fixed-price jobs for small and mid-sized companies: Active Directory and Microsoft 365 audits,
            cleanups and migrations, plus the automation that keeps them clean.
          </p>

          <div className="motion-safe:animate-rise mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:180ms] sm:flex-row">
            <ButtonLink href="#contact" size="lg" className="w-full sm:w-auto">
              Start a project
            </ButtonLink>
            <ButtonLink href="#pricing" size="lg" variant="secondary" className="w-full sm:w-auto">
              See pricing
            </ButtonLink>
          </div>

          <div className="motion-safe:animate-rise mt-16 [animation-delay:240ms]">
            <p className="font-mono text-xs uppercase tracking-wider text-fg-subtle">Works with your stack</p>
            <ul className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-sm text-fg-muted">
              {stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Services (bento) */}
        <section aria-labelledby="services-h" id="services" className="py-24">
          <SectionHeading
            id="services-h"
            kicker="Services"
            title="What I take off your plate"
            intro="Three kinds of work, all with a defined deliverable. Pick a package or describe the problem and I'll scope it."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {serviceCategories.map((cat, i) => {
              const Icon = categoryIcon[cat.id as keyof typeof categoryIcon] ?? Server;
              return (
                <article key={cat.id} className={cn(card, "flex flex-col p-6 sm:p-7", i === 0 && "md:col-span-2")}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-brand">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm text-brand">{categoryFromPrice(cat)}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-medium text-fg">{cat.title}</h3>
                  <p className="mt-2 leading-relaxed text-fg-muted">{cat.summary}</p>
                  <ul className={cn("mt-6 grid gap-x-6 text-sm", i === 0 && "sm:grid-cols-2")}>
                    {cat.packages.map((p) => (
                      <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t border-line py-2.5">
                        <span className="text-fg">{p.title}</span>
                        <span className="shrink-0 font-mono text-xs text-fg-subtle">{formatPrice(p)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
            <article className={cn(card, "flex flex-col p-6 sm:p-7 md:col-span-2")}>
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-brand">
                <FileText size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-medium text-fg">Every job ends in writing</h3>
              <p className="mt-2 leading-relaxed text-fg-muted">
                You keep everything, whether or not you hire me again.
              </p>
              <ul className="mt-6 grid gap-x-6 text-sm sm:grid-cols-2">
                {["Findings report with priorities", "Scripts committed to your repo", "Runbook for day-to-day operation", "Rollback plan for every change"].map((d) => (
                  <li key={d} className="flex items-center gap-2.5 border-t border-line py-2.5 text-fg">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Results */}
        <section aria-labelledby="results-h" id="results" className="border-t border-line py-24">
          <SectionHeading
            id="results-h"
            kicker="Results"
            title="Numbers from recent jobs"
            intro="Client names and identifying details are withheld."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {results.map((r) => (
              <article key={r.label} className={cn(card, "p-6 sm:p-7")}>
                <p className="font-mono text-3xl font-medium tracking-tight text-brand sm:text-4xl">{r.value}</p>
                <h3 className="mt-2 text-sm text-fg">{r.label}</h3>
                <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-fg-muted">{r.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Process */}
        <section aria-labelledby="process-h" id="process" className="border-t border-line py-24">
          <SectionHeading id="process-h" kicker="Process" title="How a job runs" />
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

        {/* Pricing */}
        <section aria-labelledby="pricing-h" id="pricing" className="border-t border-line py-24">
          <SectionHeading
            id="pricing-h"
            kicker="Pricing"
            title="Every price, up front"
            intro={`Fixed prices for defined deliverables. Work that doesn't fit a package is ${site.rate}, quoted before I start.`}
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
                      className="grid gap-3 border-b border-line bg-surface p-5 last:border-b-0 sm:p-6 md:grid-cols-[14rem_1fr_auto] md:items-start md:gap-8"
                    >
                      <div>
                        <h4 className="font-medium text-fg">{p.title}</h4>
                        <p className="mt-1 font-mono text-sm text-brand">
                          {formatPrice(p)}
                          {p.meta && <span className="text-fg-subtle"> · {p.meta}</span>}
                        </p>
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

        {/* About */}
        <section aria-labelledby="about-h" id="about" className="border-t border-line py-24">
          <div className="grid gap-12 lg:grid-cols-[3fr_2fr]">
            <div>
              <SectionHeading id="about-h" kicker="About" title={site.owner} />
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-fg-muted">
                <p>
                  I&apos;ve spent 22 years in enterprise infrastructure: multi-site Active Directory forests, Exchange and
                  Microsoft 365 migrations, Windows Server estates with thousands of users, and the scripts that keep all
                  of it from needing someone to check it by hand every morning.
                </p>
                <p>
                  Smaller companies have the same problems with nobody whose job it is to fix them. I started Vertex Chaos
                  to take those jobs directly, with a fixed scope, a fixed price, and documentation good enough that you
                  don&apos;t need me for the routine work.
                </p>
              </div>
            </div>
            <dl className={cn(card, "self-start p-2")}>
              {facts.map(([k, v]) => (
                <div key={k} className="grid gap-1 border-b border-line px-4 py-3.5 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="font-mono text-xs uppercase tracking-wider text-fg-subtle sm:pt-0.5">{k}</dt>
                  <dd className="text-sm text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Contact */}
        <section aria-labelledby="contact-h" id="contact" className="border-t border-line py-24">
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <div>
              <SectionHeading
                id="contact-h"
                kicker="Contact"
                title="Tell me what's broken"
                intro="A few sentences is enough. No RFP, no intro call. On U.S. business days I reply within 4 hours with which package fits, or a quote."
              />
              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider text-fg-subtle">Email</dt>
                  <dd className="mt-1">
                    <a href={mailto} className="font-mono text-fg hover:text-brand">{site.email}</a>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider text-fg-subtle">Useful to include</dt>
                  <dd className="mt-1 text-fg-muted">On-prem, hybrid or cloud; rough user and server count; what&apos;s hurting most; any deadline.</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider text-fg-subtle">Language</dt>
                  <dd className="mt-1 text-fg-muted">English or Spanish.</dd>
                </div>
              </dl>
            </div>
            <div className={cn(card, "p-6 sm:p-8 hover:border-line")}>
              <ContactForm />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
