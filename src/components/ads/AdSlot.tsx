"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/config/site";
import { AD_SLOTS, getStoredConsent, type AdSlotId } from "@/lib/ads/adManager";

interface AdSlotProps {
  slotId: AdSlotId;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export function AdSlot({ slotId, className = "" }: AdSlotProps) {
  const spec = AD_SLOTS[slotId];
  const pushedRef = useRef(false);
  const [consentGranted, setConsentGranted] = useState(false);

  useEffect(() => {
    const syncConsent = () => {
      const c = getStoredConsent();
      setConsentGranted(c === "accepted" || c === "essential-only");
    };
    syncConsent();
    window.addEventListener("ftt-consent-updated", syncConsent);
    return () => window.removeEventListener("ftt-consent-updated", syncConsent);
  }, []);

  const hasLiveAdConfig =
    SITE_CONFIG.adsense.enabled && Boolean(spec.envSlotKey) && consentGranted;

  useEffect(() => {
    if (!hasLiveAdConfig || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script may still be loading or blocked by user extension
    }
  }, [hasLiveAdConfig]);

  // Keep fixed min-height container so CLS remains 0.00 whether ads render or not
  return (
    <aside
      aria-label="Advertisement"
      className={`w-full flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 ${className}`}
      style={{ minHeight: `${spec.minHeightPx + 24}px` }}
    >
      <span className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 select-none">
        {spec.label}
      </span>

      {hasLiveAdConfig ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight: `${spec.minHeightPx}px` }}
          data-ad-client={SITE_CONFIG.adsense.publisherId}
          data-ad-slot={spec.envSlotKey}
          data-ad-format={spec.format === "fluid" ? "fluid" : "auto"}
          data-full-width-responsive="true"
        />
      ) : (
        <div
          className="flex w-full items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white/60 text-xs text-slate-400"
          style={{ minHeight: `${spec.minHeightPx}px` }}
        >
          <span>Reserved AdSense Slot ({spec.id}) — Zero CLS</span>
        </div>
      )}
    </aside>
  );
}
