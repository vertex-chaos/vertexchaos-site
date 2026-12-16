import type { Metadata } from "next";
import { formatDate, getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Field notes on Active Directory, Windows infrastructure, networking and AI-assisted operations, from engagements and lab work.",
  alternates: { canonical: "/blog" },
  openGraph: { url: "/blog", type: "website" },
};

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-brand">Blog</p>
      <h1 className="mt-3 text-balance text-4xl font-medium tracking-tight sm:text-5xl">Field notes</h1>
      <p className="mt-4 text-pretty text-lg leading-relaxed text-fg-muted">
        Practical write-ups on infrastructure, automation and the edge cases that break rollouts.
      </p>
      <ol className="mt-12 space-y-4">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="relative rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-strong sm:p-7">
              <p className="font-mono text-xs text-fg-subtle">
                <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.minutes} min read
              </p>
              <h2 className="mt-2 text-xl font-medium text-fg">
                {/* Whole card is clickable via the stretched link; the heading text is the link name. */}
                <a href={`/blog/${p.slug}`} className="after:absolute after:inset-0 after:rounded-xl">{p.title}</a>
              </h2>
              <p className="mt-2 text-pretty leading-relaxed text-fg-muted">{p.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Topics">
                {p.tags.map((t) => (
                  <li key={t} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs text-fg-muted">{t}</li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
