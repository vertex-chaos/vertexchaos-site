import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";

// Next.js adds <meta name="robots" content="noindex"> to not-found pages itself.
export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-6">
      <p className="font-mono text-sm text-brand">404</p>
      <h1 className="mt-3 text-4xl font-medium tracking-tight sm:text-5xl">Page not found</h1>
      <p className="mt-4 text-lg text-fg-muted">The link may be old, or the address may have a typo.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Home</ButtonLink>
        <ButtonLink href="/#services" variant="secondary">Services</ButtonLink>
        <ButtonLink href="/#contact" variant="secondary">Contact</ButtonLink>
      </div>
    </section>
  );
}
