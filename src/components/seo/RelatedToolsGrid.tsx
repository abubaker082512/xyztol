import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOLS_BY_ID, type ToolDefinition } from "@/config/tools";

interface RelatedToolsGridProps {
  toolIds: string[];
  title?: string;
}

export function RelatedToolsGrid({
  toolIds,
  title = "Related Free Tools",
}: RelatedToolsGridProps) {
  const items = toolIds
    .map((id) => TOOLS_BY_ID[id])
    .filter((t): t is ToolDefinition => Boolean(t));

  if (!items.length) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold tracking-tight text-slate-900">{title}</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/${item.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-400 hover:shadow-sm"
          >
            <div>
              <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {item.category}
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-slate-900 group-hover:text-blue-600">
                {item.shortName}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {item.tagline}
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
              Open tool <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
