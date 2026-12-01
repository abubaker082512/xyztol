import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ChevronRight, Clock, ExternalLink, HelpCircle } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS, getBlogPostBySlug } from "@/config/blog";
import { buildBlogPostJsonLd } from "@/lib/seo/schema";
import { AdSlot } from "@/components/ads/AdSlot";
import { RelatedToolsGrid } from "@/components/seo/RelatedToolsGrid";

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const url = `${SITE_CONFIG.url}/blog/${post.slug}`;
  return {
    title: post.seoTitle,
    description: post.seoDescription,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.seoTitle,
      description: post.seoDescription,
      siteName: SITE_CONFIG.name,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: [{ url: "/logo/logo-stacked.png", width: 1024, height: 507, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.seoDescription,
      images: ["/logo/logo-stacked.png"],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const jsonLd = buildBlogPostJsonLd(post);
  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="swiss-grid-bg pb-16 pt-8 sm:pt-12">
      {jsonLd.map((block, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/blog" className="hover:text-blue-600">Blog &amp; Guides</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate font-semibold text-slate-900 max-w-xs sm:max-w-md">{post.title}</span>
        </nav>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <header className="border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-bold uppercase tracking-wider text-blue-700">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Updated {post.updatedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {post.readTime}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{post.excerpt}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Open Unified Smart Workspace
              </Link>
              <span className="text-xs text-slate-500">
                By{" "}
                <a
                  href={SITE_CONFIG.creator.url}
                  target="_blank"
                  rel="noopener"
                  className="font-semibold text-slate-800 hover:text-blue-600"
                >
                  {SITE_CONFIG.creator.name}
                </a>
              </span>
            </div>
          </header>

          {/* Top Ad Slot */}
          <div className="my-6">
            <AdSlot slotId="hero-bottom" />
          </div>

          {/* Comparison Table */}
          <section className="my-8">
            <h2 className="text-lg font-bold text-slate-900">{post.comparisonTable.caption}</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    {post.comparisonTable.headers.map((h) => (
                      <th key={h} className="border-b border-slate-200 px-4 py-3 font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {post.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx} className={idx === 0 ? "bg-blue-50/40 font-semibold" : "bg-white"}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 text-slate-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Article Sections */}
          <div className="space-y-8">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900">{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-slate-600">
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* In-Article Ad Slot */}
          <div className="my-8">
            <AdSlot slotId="guide-in-article" />
          </div>

          {/* Platforms & Resources Referenced */}
          <section className="my-8 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-sm font-bold text-slate-900">
              Platforms &amp; Official Resources Referenced
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              External tools and documentation cited in this comparison:
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {post.platforms.map((plat) => (
                <a
                  key={plat.url}
                  href={plat.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs transition hover:border-blue-400"
                >
                  <div>
                    <p className="font-bold text-slate-900">{plat.name}</p>
                    <p className="text-[11px] text-slate-500">{plat.role}</p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                </a>
              ))}
            </div>
          </section>

          {/* FAQs */}
          {post.faqs.length > 0 && (
            <section className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <HelpCircle className="h-5 w-5 text-blue-600" />
                Frequently Asked Questions
              </h2>
              <div className="mt-4 space-y-3">
                {post.faqs.map((faq) => (
                  <div key={faq.question} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                    <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Related Free Tools */}
        <RelatedToolsGrid toolIds={post.relatedToolIds} title="Try These Tools Directly in Your Browser" />

        {/* More Guides */}
        <section className="mt-10">
          <h2 className="text-lg font-bold text-slate-900">More Guides &amp; Comparisons</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {otherPosts.map((other) => (
              <Link
                key={other.slug}
                href={`/blog/${other.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-400"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  {other.category}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900 line-clamp-2">
                  {other.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{other.readTime}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
