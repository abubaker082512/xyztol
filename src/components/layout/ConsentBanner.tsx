"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredConsent, setStoredConsent } from "@/lib/ads/adManager";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getStoredConsent()) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and privacy preference"
      className="fixed bottom-3 left-3 right-3 z-50 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur sm:left-auto sm:right-4 sm:max-w-sm"
    >
      <div className="text-xs leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-900">Your files never leave your device</p>
        <p className="mt-0.5">
          All tools run 100% locally. We use essential storage and optional AdSense cookies.{" "}
          <Link href="/privacy-policy" className="text-blue-600 underline">
            Privacy Policy
          </Link>
        </p>
      </div>
      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setStoredConsent("essential-only");
            setVisible(false);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => {
            setStoredConsent("accepted");
            setVisible(false);
          }}
          className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
