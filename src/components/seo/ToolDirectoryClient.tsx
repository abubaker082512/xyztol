"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { TOOL_CATEGORIES, type ToolCategoryId } from "@/config/site";
import { TOOLS } from "@/config/tools";

export function ToolDirectoryClient() {
  const [activeCat, setActiveCat] = useState<"all" | ToolCategoryId>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (activeCat !== "all" && t.category !== activeCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeCat, search]);

  return (
    <section className="mt-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            All {TOOLS.length} Free Browser-Native Tools
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Or jump straight to a dedicated tool workflow—every page uses the same auto-detecting engine.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tools (e.g. QR, Merge, HEIC)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCat("all")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeCat === "all"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All Tools ({TOOLS.length})
        </button>
        {TOOL_CATEGORIES.map((cat) => {
          const count = TOOLS.filter((t) => t.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeCat === cat.id
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Swiss-Grid Tool Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tool) => (
          <Link
            key={tool.id}
            href={`/${tool.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {tool.category}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
                  {tool.badge}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-600">
                {tool.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {tool.tagline}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
              Launch tool <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No tools matched &ldquo;{search}&rdquo;. Try dropping your file directly into the Smart Workspace above!
        </div>
      )}
    </section>
  );
}
