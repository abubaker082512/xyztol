import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SITE_CONFIG, TOOL_CATEGORIES } from "@/config/site";
import { TOOLS, getToolBySlug } from "@/config/tools";
import { buildToolJsonLd } from "@/lib/seo/schema";
import { SmartWorkspace } from "@/components/workspace/SmartWorkspace";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolGuideSection } from "@/components/seo/ToolGuideSection";
import { RelatedToolsGrid } from "@/components/seo/RelatedToolsGrid";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const url = `${SITE_CONFIG.url}/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: tool.seoTitle,
      description: tool.seoDescription,
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: "/logo/logo-stacked.png",
          width: 1024,
          height: 507,
          alt: tool.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.seoDescription,
      images: ["/logo/logo-stacked.png"],
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const catMeta = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const jsonLd = buildToolJsonLd(tool);

  return (
    <div className="swiss-grid-bg pb-16 pt-8 sm:pt-10">
      {jsonLd.map((block, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
        >
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {catMeta && (
            <>
              <Link href={`/${catMeta.slug}`} className="hover:text-blue-600">
                {catMeta.label}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="font-semibold text-slate-900">{tool.shortName}</span>
        </nav>

        <div className="mb-6 max-w-3xl">
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
            {tool.badge}
          </span>
          <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {tool.heroTitle}
          </h1>
          <p className="mt-2 text-base text-slate-600">{tool.heroSubtitle}</p>
        </div>

        {/* Same Unified SmartWorkspace pre-configured for this tool */}
        <SmartWorkspace initialToolId={tool.id} />

        {/* Zero-CLS Hero Bottom Ad Slot */}
        <div className="mt-6">
          <AdSlot slotId="hero-bottom" />
        </div>

        <ToolGuideSection tool={tool} />
        <RelatedToolsGrid toolIds={tool.relatedIds} />
      </div>
    </div>
  );
}
