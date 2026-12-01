import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS } from "@/config/blog";
import { buildBlogIndexJsonLd } from "@/lib/seo/schema";
import { AdSlot } from "@/components/ads/AdSlot";

const blogUrl = `${SITE_CONFIG.url}/blog`;

export const metadata: Metadata = {
  title: `Blog, Tool Comparisons & Guides | ${SITE_CONFIG.name}`,
  description:
    "In-depth guides and tool comparisons covering iLovePDF alternatives, TinyPNG & Squoosh image compression, private HEIC/PSD conversion, static QR codes, and Core Web Vitals.",
  alternates: { canonical: blogUrl },
  openGraph: {
    type: "website",
    url: blogUrl,
    title: `Blog, Tool Comparisons & Guides | ${SITE_CONFIG.name}`,
    description:
      "Compare FreeTechTools.online against top PDF, image, and QR platforms and learn privacy-first browser workflows.",
    siteName: SITE_CONFIG.name,
    images: [{ url: "/logo/logo-stacked.png", width: 1024, height: 507, alt: "FreeTechTools.online Blog" }],
  },
};

export default function BlogIndexPage() {
  const jsonLd = buildBlogIndexJsonLd(BLOG_POSTS);

  // Deduplicate top external reference platforms featured across our guides
  const featuredPlatforms = Array.from(
    new Map(
      BLOG_POSTS.flatMap((p) => p.platforms).map((ref) => [ref.url, ref])
    ).values()
  );

  return (
    <div className="swiss-grid-bg py-10 sm:py-14">
      {jsonLd.map((block, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-slate-900">Blog &amp; Guides</span>
        </nav>

        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <BookOpen className="h-3.5 w-3.5" /> Guides, Benchmarks &amp; Comparisons
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            FreeTechTools Blog &amp; Platform Comparisons
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Practical guides on browser-native PDF editing, lossless image optimization, static QR codes, and how zero-upload tools compare with cloud suites.
          </p>
        </div>

        <div className="mt-6">
          <AdSlot slotId="hero-bottom" />
        </div>

        {/* Articles Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span className="rounded bg-slate-100 px-2 py-0.5 uppercase tracking-wider text-slate-700">
                    {post.category}
                  </span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 group-hover:text-blue-600">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <time dateTime={post.updatedAt} className="text-[11px] text-slate-400">
                  Updated {post.updatedAt}
                </time>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Read guide <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Industry Platforms & Ecosystem Directory */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Ecosystem &amp; Top Platforms Referenced in Our Guides
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Explore leading PDF, image, vector, QR, and web-performance platforms compared across our technical benchmarks.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPlatforms.map((plat) => (
              <a
                key={plat.url}
                href={plat.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs transition hover:border-blue-400 hover:bg-white"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-bold text-slate-900">{plat.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{plat.role}</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
