import type { Metadata } from "next";
import { mailto, site } from "@/lib/site";

const UPDATED = "2026-11-27";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What vertexchaos.com collects (contact form, email, cookieless analytics, request logs), who processes it, how long it is kept, and how to request deletion.",
  alternates: { canonical: "/privacy" },
  openGraph: { url: "/privacy" },
};

const a = "text-brand underline underline-offset-2 hover:text-brand-strong";

export default function Privacy() {
  const updated = new Date(`${UPDATED}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  });
  return (
    <article className="mx-auto max-w-2xl px-5 py-20 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-brand">Legal</p>
      <h1 className="mt-3 text-4xl font-medium tracking-tight">Privacy policy</h1>
      <p className="mt-3 font-mono text-xs text-fg-subtle">Last updated <time dateTime={UPDATED}>{updated}</time></p>

      <div className="mt-10 space-y-8 leading-relaxed text-fg-muted [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-fg [&_li]:mt-2 [&_strong]:font-medium [&_strong]:text-fg [&_ul]:list-disc [&_ul]:pl-5 [&_li::marker]:text-brand">
        <p>
          This site is run by Vertex Chaos LLC. It is a static site with no accounts, no advertising and no tracking
          cookies. This page explains the little data it does handle.
        </p>
        <section>
          <h2>What is collected</h2>
          <ul>
            <li><strong>Contact form.</strong> The name, email address, selected package and message you submit. Nothing is sent until you press send.</li>
            <li><strong>Email.</strong> If you write to <a className={a} href={mailto}>{site.email}</a>, your message and address are stored in that mailbox.</li>
            <li><strong>Analytics.</strong> Cloudflare Web Analytics counts page views (page, referrer, country, browser type). It sets no cookies and does not track you across sites.</li>
            <li><strong>Request logs.</strong> Cloudflare processes standard request data (IP address, user agent, URL, time) to serve the site and protect it from abuse.</li>
          </ul>
        </section>
        <section>
          <h2>How it is used</h2>
          <p>Contact details are used only to reply to you and, if we work together, to deliver and invoice the job. Nothing is sold, shared for marketing, or added to a mailing list.</p>
        </section>
        <section>
          <h2>Processors</h2>
          <ul>
            <li><strong>Formspree</strong> receives form submissions and forwards them by email. <a className={a} href="https://formspree.io/legal/privacy-policy" rel="noopener noreferrer">Formspree privacy policy</a>.</li>
            <li><strong>Cloudflare</strong> hosts the site and provides analytics. <a className={a} href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">Cloudflare privacy policy</a>.</li>
          </ul>
        </section>
        <section>
          <h2>Retention</h2>
          <p>Inquiries that don&apos;t become client work are deleted within 12 months. Client records are kept as long as the engagement and tax or legal obligations require.</p>
        </section>
        <section>
          <h2>Your rights</h2>
          <p>To see, correct or delete what is held about you, email <a className={a} href={mailto}>{site.email}</a>. Requests are handled within 30 days.</p>
        </section>
        <section>
          <h2>Changes</h2>
          <p>If this policy changes, the date at the top changes with it.</p>
        </section>
      </div>
    </article>
  );
}
