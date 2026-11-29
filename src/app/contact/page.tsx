import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { ContactForm } from "@/components/layout/ContactForm";

export const metadata: Metadata = {
  title: `Contact ${SITE_CONFIG.name} — Feedback & Tool Requests`,
  description: `Get in touch with the ${SITE_CONFIG.name} and ${SITE_CONFIG.creator.name} team for support, feedback, or new tool suggestions.`,
  alternates: { canonical: `${SITE_CONFIG.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Contact Support &amp; Requests
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Have a bug to report, a business inquiry, or a new PDF/image utility you want added to {SITE_CONFIG.name}? Reach out below or email{" "}
          <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="font-semibold text-blue-600 underline">
            {SITE_CONFIG.contactEmail}
          </a>
          .
        </p>
        <ContactForm />
      </div>
    </div>
  );
}
