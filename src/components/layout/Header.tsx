"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { Search, Sparkles, Menu, X } from "lucide-react";
import { SITE_CONFIG, TOOL_CATEGORIES } from "@/config/site";
import { TOOLS } from "@/config/tools";

export function Header() {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS.slice(0, 6);
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [query]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm transition group-hover:bg-blue-700">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-slate-900">
              FreeTechTools<span className="text-blue-600">.online</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Smart File &amp; QR Suite
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {TOOL_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cat.slug}`}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {cat.shortLabel}
            </Link>
          ))}
          <Link
            href="/about"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            About
          </Link>
        </nav>

        {/* Quick Tool Search + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
              <Search className="mr-2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Jump to tool (e.g. Merge, QR, HEIC)..."
                aria-label="Search tools"
                className="w-48 lg:w-60 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {searchOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {matches.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-slate-500">
                    No matching tool found. Try dropping your file directly on the workspace!
                  </p>
                ) : (
                  <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {matches.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={`/${tool.slug}`}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {tool.shortName}
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {tool.tagline}
                            </p>
                          </div>
                          <span className="ml-2 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                            {tool.category}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {TOOL_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {cat.label}
              </Link>
            ))}
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              About {SITE_CONFIG.shortName}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Contact
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
