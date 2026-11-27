import { site, mailto } from "@/lib/site";
import { Logo } from "./logo";

const columns = [
  { title: "Site", links: [...site.nav, { label: "Contact", href: "/#contact" }] },
  {
    title: "Elsewhere",
    links: [
      { label: "Upwork", href: site.links.upwork, external: true },
      { label: "GitHub", href: site.links.github, external: true },
      { label: "LinkedIn", href: site.links.linkedin, external: true },
      { label: "Email", href: mailto },
    ],
  },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-subtle">
            Infrastructure and automation consulting by {site.owner}. Vertex Chaos LLC, {site.location}.
          </p>
          <a href={mailto} className="mt-4 inline-block font-mono text-sm text-fg-muted hover:text-brand">
            {site.email}
          </a>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="font-mono text-xs uppercase tracking-wider text-fg-subtle">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-fg-muted transition-colors hover:text-fg"
                    {...("external" in l && l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-6 font-mono text-xs text-fg-subtle sm:px-6">
          © {new Date().getFullYear()} Vertex Chaos LLC
        </p>
      </div>
    </footer>
  );
}
