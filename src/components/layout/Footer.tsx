import Link from "next/link";
import { ShieldCheck, ExternalLink } from "lucide-react";
import { SITE_CONFIG, TOOL_CATEGORIES } from "@/config/site";
import { TOOLS } from "@/config/tools";

export function Footer() {
  const pdfLinks = TOOLS.filter((t) => t.category === "pdf").slice(0, 6);
  const imageDesignLinks = TOOLS.filter(
    (t) => t.category === "image" || t.category === "design"
  ).slice(0, 6);
  const qrLinks = TOOLS.filter((t) => t.category === "qr");

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-flex items-center">
              <img
                src="/logo/logo-horizontal.png"
                alt="FreeTechTools.online — Smart File & QR Suite"
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Fast, zero-upload PDF, Image, Vector SVG, Photoshop PSD, and QR Code utilities running 100% locally inside your browser.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Client-Side Privacy
            </div>
          </div>

          {/* PDF Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              PDF Utilities
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {pdfLinks.map((t) => (
                <li key={t.id}>
                  <Link href={`/${t.slug}`} className="hover:text-blue-600">
                    {t.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/pdf-tools" className="font-semibold text-blue-600 hover:underline">
                  All PDF Tools &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Image & Design Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Image, PSD &amp; Vector
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {imageDesignLinks.map((t) => (
                <li key={t.id}>
                  <Link href={`/${t.slug}`} className="hover:text-blue-600">
                    {t.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/image-tools" className="font-semibold text-blue-600 hover:underline">
                  All Image &amp; Design Tools &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* QR & Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              QR Suite &amp; Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {qrLinks.map((t) => (
                <li key={t.id}>
                  <Link href={`/${t.slug}`} className="hover:text-blue-600">
                    {t.shortName}
                  </Link>
                </li>
              ))}
              {TOOL_CATEGORIES.filter((c) => c.id === "design").map((c) => (
                <li key={c.id}>
                  <Link href={`/${c.slug}`} className="hover:text-blue-600">
                    {c.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/blog" className="font-semibold text-blue-600 hover:underline">
                  Blog &amp; Comparisons
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-blue-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-600">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. Free forever with zero watermarks.
          </p>
          <p className="flex items-center gap-1.5">
            <span>{SITE_CONFIG.creator.label}:</span>
            <a
              href={SITE_CONFIG.creator.url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-blue-600"
            >
              {SITE_CONFIG.creator.name}
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
