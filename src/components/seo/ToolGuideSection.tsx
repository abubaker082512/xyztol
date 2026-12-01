import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, HelpCircle, Lightbulb, ShieldCheck } from "lucide-react";
import type { ToolDefinition } from "@/config/tools";
import { BLOG_POSTS } from "@/config/blog";
import { AdSlot } from "@/components/ads/AdSlot";

interface ToolGuideSectionProps {
  tool: ToolDefinition;
}

export function ToolGuideSection({ tool }: ToolGuideSectionProps) {
  const matchingPosts = BLOG_POSTS.filter(
    (p) => p.relatedToolIds.includes(tool.id) || p.category === tool.category
  ).slice(0, 2);

  return (
    <div className="mt-12 space-y-10">
      {/* How-To Steps */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          How to use {tool.name}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {tool.howToSteps.map((step, idx) => (
            <div
              key={step.name}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {idx + 1}
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{step.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* In-Article AdSense Slot */}
      <AdSlot slotId="guide-in-article" />

      {/* Technical Specs & Rich Editorial Guide */}
      <section className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Why run {tool.shortName} inside your browser?
          </h2>
          {tool.editorialParagraphs.map((para, idx) => (
            <p key={idx} className="text-sm leading-relaxed text-slate-600">
              {para}
            </p>
          ))}

          {tool.proTips.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Lightbulb className="h-4 w-4" /> Pro Tips
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
                {tool.proTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-sm font-bold text-slate-900">Technical Specifications</h3>
            <dl className="mt-3 divide-y divide-slate-200 text-xs">
              {tool.specs.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-slate-600">{row.label}</dt>
                  <dd className="text-right font-medium text-slate-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4" /> Zero-Upload Privacy Guarantee
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-emerald-900">
              Your documents never touch an external file server. Need to process confidential contracts, IDs, or client photos? Learn more on our{" "}
              <Link href="/privacy-policy" className="font-semibold underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
          <HelpCircle className="h-5 w-5 text-blue-600" />
          Frequently Asked Questions
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {tool.faqs.map((faq) => (
            <div key={faq.question} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {matchingPosts.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-blue-600" />
            Related Guides &amp; Platform Comparisons
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {matchingPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-blue-400 hover:bg-white"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    {post.readTime}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 group-hover:text-blue-600">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                  Read guide <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
