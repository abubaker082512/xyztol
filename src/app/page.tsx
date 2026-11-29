import type { Metadata } from "next";
import { ShieldCheck, Sparkles, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { buildHomeJsonLd } from "@/lib/seo/schema";
import { SmartWorkspace } from "@/components/workspace/SmartWorkspace";
import { ToolDirectoryClient } from "@/components/seo/ToolDirectoryClient";
import { AdSlot } from "@/components/ads/AdSlot";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Drop Any File, Auto-Detect & Convert Free (PDF, Image, QR)`,
  description: SITE_CONFIG.description,
  alternates: {
    canonical: `${SITE_CONFIG.url}/`,
  },
};

export default function HomePage() {
  const jsonLd = buildHomeJsonLd();

  return (
    <div className="swiss-grid-bg pb-16 pt-8 sm:pt-12">
      {jsonLd.map((block, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Crisp Hero Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            Smart File Auto-Detection &bull; 25 Free Utilities
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Drop Any File. <span className="text-blue-600">We Detect &amp; Convert.</span>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
            One unified workspace for PDFs, images, Photoshop PSDs, Vector SVGs, iPhone HEICs, and QR Codes. Zero server uploads, zero watermarks, 100% browser-native.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              100% Private (Never Uploaded)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              Instant Local Processing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Auto-Detects File Type &amp; Embedded QR
            </span>
          </div>
        </div>

        {/* Unified 3-Mode Smart Workspace */}
        <div className="mt-8">
          <SmartWorkspace />
        </div>

        {/* Zero-CLS Hero Bottom AdSense Slot */}
        <div className="mt-6">
          <AdSlot slotId="hero-bottom" />
        </div>

        {/* Filterable Tool Directory */}
        <ToolDirectoryClient />

        {/* Editorial Trust Section for SEO & AdSense Quality */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Why {SITE_CONFIG.name} works differently from traditional file converters
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 text-sm leading-relaxed text-slate-600 md:grid-cols-3">
            <div>
              <h3 className="font-bold text-slate-900">1. Magic-Byte Smart Detection</h3>
              <p className="mt-1">
                Instead of clicking through 20 menus first, just drop your PDF, photo, PSD, SVG, or HEIC file. Our engine reads the binary header locally, checks raster images for embedded QR codes, and presents the exact conversions you need.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">2. True Client-Side Privacy</h3>
              <p className="mt-1">
                Every merge, split, compression, PSD layer export, and QR scan executes inside your own browser memory via HTML5 Canvas, pdf-lib, and pdf.js—so sensitive contracts and personal photos never leave your device.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">3. Built for Speed &amp; Clean Output</h3>
              <p className="mt-1">
                No sign-ups, no paywalled watermarks, and no expiring dynamic QR redirects. Download crisp PDFs, high-DPI PNGs, WebPs, layered PSDs, or vector SVGs immediately.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
