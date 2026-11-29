"use client";

import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { getRewardedAdAdapter } from "@/lib/ads/adManager";
import { formatBytes, triggerDownload } from "@/lib/engines/utils";

interface ResultCardProps {
  title: string;
  subtitle?: string;
  primaryLabel: string;
  primaryBlob?: Blob | null;
  primaryFilename?: string;
  onPrimaryAction?: () => Promise<void> | void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  onReset?: () => void;
}

export function ResultCard({
  title,
  subtitle,
  primaryLabel,
  primaryBlob,
  primaryFilename,
  onPrimaryAction,
  secondaryLabel,
  onSecondaryAction,
  onReset,
}: ResultCardProps) {
  const handleDownload = async () => {
    const adapter = getRewardedAdAdapter();
    if (adapter.isAvailable()) {
      const res = await adapter.requestRewardedAd("download-ready");
      if (!res.granted) return;
    }
    if (onPrimaryAction) {
      await onPrimaryAction();
      return;
    }
    if (primaryBlob && primaryFilename) {
      triggerDownload(primaryBlob, primaryFilename);
    }
  };

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-4 lg:col-span-7">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <h4 className="text-base font-bold text-slate-900">{title}</h4>
            {subtitle && <p className="mt-0.5 text-sm text-slate-600">{subtitle}</p>}
            {primaryBlob && (
              <p className="mt-1 text-xs font-medium text-slate-500">
                Ready size: {formatBytes(primaryBlob.size)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            {primaryLabel}
          </button>

          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {secondaryLabel}
            </button>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-white hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start Over
            </button>
          )}
        </div>
      </div>

      {/* AdSense-safe companion unit clearly separated from download button */}
      <div className="lg:col-span-5">
        <AdSlot slotId="result-companion" />
      </div>
    </div>
  );
}
