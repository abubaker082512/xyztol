import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Terms of Service | ${SITE_CONFIG.name}`,
  description: `Terms of service for using ${SITE_CONFIG.name} free browser-based PDF, image, design, and QR tools.`,
  alternates: { canonical: `${SITE_CONFIG.url}/terms` },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
        <header>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs text-slate-500">Last updated: November 2026</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p>
            By accessing or using {SITE_CONFIG.name}, operated by{" "}
            <a
              href={SITE_CONFIG.creator.url}
              target="_blank"
              rel="noopener"
              className="text-blue-600 underline"
            >
              {SITE_CONFIG.creator.name}
            </a>
            , you agree to these Terms of Service and our{" "}
            <Link href="/privacy-policy" className="text-blue-600 underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Permitted Use</h2>
          <p>
            All PDF, image, PSD, SVG, HEIC, and QR tools on {SITE_CONFIG.name} are provided free for personal, educational, and commercial workflows. You remain solely responsible for verifying that you hold the necessary rights or permissions for any files you process.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. No Warranty &amp; Local Backups</h2>
          <p>
            Tools are provided &ldquo;as is&rdquo; without warranty of any kind. Because all conversions execute inside your browser, please keep original copies of important files before overwriting or deleting them on your device.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Contact</h2>
          <p>
            Questions regarding these terms may be sent to{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-blue-600 underline">
              {SITE_CONFIG.contactEmail}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
