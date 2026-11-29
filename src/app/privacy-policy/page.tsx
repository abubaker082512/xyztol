import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.name}`,
  description: `How ${SITE_CONFIG.name} protects your files with 100% client-side processing and discloses Google AdSense cookie usage.`,
  alternates: { canonical: `${SITE_CONFIG.url}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
        <header>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500">Last updated: November 2026</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Zero-Upload File Processing</h2>
          <p>
            {SITE_CONFIG.name} processes PDFs, images, PSD files, SVGs, HEIC photos, and QR scans entirely inside your web browser using JavaScript and HTML5 Canvas APIs. Files you drop or select are never uploaded to, stored on, or transmitted across our servers. Once you close or refresh your browser tab, processed files in memory are discarded.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Camera &amp; Clipboard Access</h2>
          <p>
            When you explicitly click to use the live QR Code Scanner or press Ctrl+V to paste an image, your browser accesses your webcam stream or clipboard strictly inside local memory to decode QR payloads or render images. Video frames are never recorded or transmitted.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. Cookies &amp; Google AdSense</h2>
          <p>
            To keep {SITE_CONFIG.name} free without watermarks or accounts, we may display advertisements served by Google AdSense and its certified advertising partners.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites on the Internet.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to {SITE_CONFIG.name} and/or other sites.
            </li>
            <li>
              You may opt out of personalized advertising by visiting{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                aboutads.info
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Contact Information</h2>
          <p>
            For privacy questions, GDPR/CCPA requests, or support, please reach out via our{" "}
            <Link href="/contact" className="text-blue-600 underline">
              Contact page
            </Link>{" "}
            or email{" "}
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
