export type AdSlotId = "hero-bottom" | "result-companion" | "guide-in-article";

export interface AdSlotSpec {
  id: AdSlotId;
  label: string;
  format: "horizontal" | "rectangle" | "fluid";
  minHeightPx: number;
  envSlotKey: string;
}

export const AD_SLOTS: Record<AdSlotId, AdSlotSpec> = {
  "hero-bottom": {
    id: "hero-bottom",
    label: "Advertisement",
    format: "horizontal",
    minHeightPx: 90,
    envSlotKey: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HERO || "",
  },
  "result-companion": {
    id: "result-companion",
    label: "Advertisement",
    format: "rectangle",
    minHeightPx: 250,
    envSlotKey: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT || "",
  },
  "guide-in-article": {
    id: "guide-in-article",
    label: "Advertisement",
    format: "fluid",
    minHeightPx: 280,
    envSlotKey: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE || "",
  },
};

export interface RewardedAdOutcome {
  granted: boolean;
  provider: "ungated-default" | "gam-rewarded";
  reason?: string;
}

export interface RewardedAdAdapter {
  isAvailable(): boolean;
  requestRewardedAd(placementId: string): Promise<RewardedAdOutcome>;
}

/**
 * Default adapter keeps all downloads 100% instant and ungated for standard
 * Google AdSense compliance (AdSense for Content forbids incentivized ad gates).
 * Replace or extend this with a Google Ad Manager (GAM) GPT Rewarded Slot
 * adapter if rewarded web ads are approved in the future.
 */
class UngatedDefaultAdapter implements RewardedAdAdapter {
  isAvailable(): boolean {
    return false;
  }

  async requestRewardedAd(): Promise<RewardedAdOutcome> {
    return {
      granted: true,
      provider: "ungated-default",
    };
  }
}

let activeRewardedAdapter: RewardedAdAdapter = new UngatedDefaultAdapter();

export function registerRewardedAdAdapter(adapter: RewardedAdAdapter): void {
  activeRewardedAdapter = adapter;
}

export function getRewardedAdAdapter(): RewardedAdAdapter {
  return activeRewardedAdapter;
}

const CONSENT_STORAGE_KEY = "ftt_cookie_consent_v1";
export type ConsentChoice = "accepted" | "essential-only" | null;

export function getStoredConsent(): ConsentChoice {
  if (typeof window === "undefined") return null;
  const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  if (val === "accepted" || val === "essential-only") return val;
  return null;
}

export function setStoredConsent(choice: Exclude<ConsentChoice, null>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  window.dispatchEvent(new CustomEvent("ftt-consent-updated", { detail: choice }));
}
