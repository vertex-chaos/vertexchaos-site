import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { HireMe } from "@/components/hire-me";
import { JsonLd } from "@/components/json-ld";
import { formatDate, getPost, getPosts } from "@/lib/blog";
import { site } from "@/lib/site";

// Static export: every post is generated at build time; unknown slugs are a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: { url, type: "article", title: post.title, description: post.summary, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = `${site.url}/blog/${post.slug}`;

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          url,
          mainEntityOfPage: url,
          keywords: post.tags.join(", "),
          author: { "@type": "Organization", name: site.name, url: site.url },
          publisher: { "@type": "Organization", name: site.name, url: site.url },
        }}
      />
      <a href="/blog" className="inline-flex items-center gap-1.5 rounded-sm py-1 text-sm text-fg-muted hover:text-fg">
        <ArrowLeft size={16} aria-hidden="true" /> All posts
      </a>
      <header className="mt-8">
        <p className="font-mono text-xs text-fg-subtle">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
        </p>
        <h1 className="mt-3 text-balance text-3xl font-medium leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-fg-muted">{post.summary}</p>
      </header>

      {/* Trusted, build-time HTML from content/blog (raw HTML in Markdown is stripped). */}
      <div className="prose-vc mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />

      <aside aria-labelledby="cta-h" className="mt-16 rounded-xl border border-line bg-surface p-6 sm:p-8">
        <h2 id="cta-h" className="text-xl font-medium text-fg">Working on something like this?</h2>
        <p className="mt-2 text-pretty leading-relaxed text-fg-muted">
          <strong className="font-semibold text-fg">vertex chaos</strong> takes this kind of work on as fixed-scope
          engagements. Describe your environment and we&apos;ll recommend a package or scope it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/#contact" size="md">Get in touch</ButtonLink>
          <HireMe size="md" variant="secondary" />
        </div>
      </aside>
    </article>
  );
}
