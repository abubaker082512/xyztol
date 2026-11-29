import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `About ${SITE_CONFIG.name} — Privacy-First Smart File & QR Suite`,
  description: `Learn how ${SITE_CONFIG.name} delivers 25 browser-based PDF, image, PSD, vector SVG, and QR utilities built by ABT IT Innovations.`,
  alternates: { canonical: `${SITE_CONFIG.url}/about` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          About FreeTechTools.online
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          One Unified Workspace for Everyday File &amp; QR Tasks
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {SITE_CONFIG.name} was designed around a simple frustration: most online utility websites force you to hunt through dozens of separate pages, upload confidential PDFs or personal photos to unknown remote servers, and wait in queues just to merge two documents or convert a single image.
        </p>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Instead, our Smart Workspace inspects file signatures right inside your browser tab, surfaces every valid conversion automatically (including scanning dropped images for QR codes), and processes everything locally with zero server storage and zero watermarks.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="mt-2 text-sm font-bold text-slate-900">Zero Server Uploads</h2>
            <p className="mt-1 text-xs text-slate-600">
              All PDF, image, PSD, and QR operations execute locally in browser memory.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <h2 className="mt-2 text-sm font-bold text-slate-900">Auto-Detection</h2>
            <p className="mt-1 text-xs text-slate-600">
              Magic-byte file inspection identifies real formats regardless of filename.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Zap className="h-5 w-5 text-amber-500" />
            <h2 className="mt-2 text-sm font-bold text-slate-900">Built by Engineers</h2>
            <p className="mt-1 text-xs text-slate-600">
              Engineered and maintained by{" "}
              <a
                href={SITE_CONFIG.creator.url}
                target="_blank"
                rel="noopener"
                className="font-semibold text-blue-600 hover:underline"
              >
                {SITE_CONFIG.creator.name}
              </a>
              .
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-base font-bold text-slate-900">
            About {SITE_CONFIG.creator.name}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {SITE_CONFIG.name} is created and maintained by{" "}
            <a
              href={SITE_CONFIG.creator.url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
            >
              {SITE_CONFIG.creator.name}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            , a full-stack web, AI, and cloud software engineering studio building fast, practical tools for teams and everyday users worldwide.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Open Smart Workspace
            </Link>
            <Link
              href="/contact"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
