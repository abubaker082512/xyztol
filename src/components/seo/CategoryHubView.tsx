import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { TOOL_CATEGORIES, type ToolCategoryId } from "@/config/site";
import { getToolsByCategory } from "@/config/tools";
import { buildCategoryJsonLd } from "@/lib/seo/schema";
import { SmartWorkspace } from "@/components/workspace/SmartWorkspace";
import { AdSlot } from "@/components/ads/AdSlot";

interface CategoryHubViewProps {
  categoryId: ToolCategoryId;
}

export function CategoryHubView({ categoryId }: CategoryHubViewProps) {
  const cat = TOOL_CATEGORIES.find((c) => c.id === categoryId)!;
  const tools = getToolsByCategory(categoryId);
  const jsonLd = buildCategoryJsonLd(cat, tools);

  return (
    <div className="swiss-grid-bg py-8 sm:py-12">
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
          <span className="font-semibold text-slate-900">{cat.label}</span>
        </nav>

        <div className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {cat.label}
          </h1>
          <p className="mt-2 text-base text-slate-600">{cat.description}</p>
        </div>

        <SmartWorkspace initialToolId={tools[0]?.id} />

        <div className="mt-6">
          <AdSlot slotId="hero-bottom" />
        </div>

        <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md"
            >
              <div>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
                  {tool.badge}
                </span>
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-600">
                  {tool.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tool.tagline}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                Open tool <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
