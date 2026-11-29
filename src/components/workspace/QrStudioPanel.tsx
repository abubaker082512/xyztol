"use client";

import { useEffect, useState } from "react";
import { Download, Image as ImageIcon, Link2, Mail, MessageSquare, Type, User, Wifi, X } from "lucide-react";
import {
  buildQrPayload,
  generateQrOutputs,
  type QrContentType,
  type QrGeneratedOutput,
  type QrPayloadFields,
} from "@/lib/engines/qrEngine";
import { toPdfBlob, triggerDownload } from "@/lib/engines/utils";

interface QrStudioPanelProps {
  initialText?: string;
}

const QR_TABS: { id: QrContentType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "url", label: "URL", icon: Link2 },
  { id: "text", label: "Text", icon: Type },
  { id: "wifi", label: "WiFi", icon: Wifi },
  { id: "vcard", label: "vCard", icon: User },
  { id: "email", label: "Email", icon: Mail },
  { id: "sms", label: "SMS", icon: MessageSquare },
];

export function QrStudioPanel({ initialText = "" }: QrStudioPanelProps) {
  const looksLikeUrl = /^https?:\/\//i.test(initialText) || /\.[a-z]{2,}(\/|$)/i.test(initialText);

  const [tab, setTab] = useState<QrContentType>(
    initialText ? (looksLikeUrl ? "url" : "text") : "url"
  );
  const [fields, setFields] = useState<QrPayloadFields>({
    url: looksLikeUrl ? initialText : "https://freetechtools.online",
    text: !looksLikeUrl && initialText ? initialText : "",
    wifiEncryption: "WPA",
  });

  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [output, setOutput] = useState<QrGeneratedOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialText) return;
    const isUrl = /^https?:\/\//i.test(initialText) || /\.[a-z]{2,}(\/|$)/i.test(initialText);
    setTab(isUrl ? "url" : "text");
    setFields((prev) => ({
      ...prev,
      url: isUrl ? initialText : prev.url,
      text: !isUrl ? initialText : prev.text,
    }));
  }, [initialText]);

  const payload = buildQrPayload(tab, fields);

  useEffect(() => {
    let active = true;
    if (!payload) {
      setOutput(null);
      return;
    }
    generateQrOutputs(payload, {
      fgColor,
      bgColor,
      errorCorrectionLevel: logoFile ? "H" : ecc,
      size: 1024,
      logoFile,
    })
      .then((res) => {
        if (active) {
          setOutput(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to generate QR");
      });

    return () => {
      active = false;
    };
  }, [payload, fgColor, bgColor, ecc, logoFile]);

  const updateField = <K extends keyof QrPayloadFields>(key: K, val: QrPayloadFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap gap-1.5">
          {QR_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Fields */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          {tab === "url" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">Website URL</label>
              <input
                type="url"
                value={fields.url || ""}
                onChange={(e) => updateField("url", e.target.value)}
                placeholder="https://example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          {tab === "text" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">Plain Text</label>
              <textarea
                rows={4}
                value={fields.text || ""}
                onChange={(e) => updateField("text", e.target.value)}
                placeholder="Enter any text, note, or code snippet..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          {tab === "wifi" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Network Name (SSID)</label>
                <input
                  type="text"
                  value={fields.wifiSsid || ""}
                  onChange={(e) => updateField("wifiSsid", e.target.value)}
                  placeholder="Office-WiFi"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Security</label>
                <select
                  value={fields.wifiEncryption || "WPA"}
                  onChange={(e) =>
                    updateField("wifiEncryption", e.target.value as "WPA" | "WEP" | "nopass")
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password (Open)</option>
                </select>
              </div>
              {fields.wifiEncryption !== "nopass" && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <input
                    type="text"
                    value={fields.wifiPassword || ""}
                    onChange={(e) => updateField("wifiPassword", e.target.value)}
                    placeholder="WiFi password"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
          )}

          {tab === "vcard" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name"
                value={fields.vcardName || ""}
                onChange={(e) => updateField("vcardName", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Company / Title"
                value={fields.vcardOrg || ""}
                onChange={(e) => updateField("vcardOrg", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={fields.vcardPhone || ""}
                onChange={(e) => updateField("vcardPhone", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={fields.vcardEmail || ""}
                onChange={(e) => updateField("vcardEmail", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Website (optional)"
                value={fields.vcardUrl || ""}
                onChange={(e) => updateField("vcardUrl", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
              />
            </div>
          )}

          {tab === "email" && (
            <div className="space-y-2.5">
              <input
                type="email"
                placeholder="Recipient email"
                value={fields.emailTo || ""}
                onChange={(e) => updateField("emailTo", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Subject (optional)"
                value={fields.emailSubject || ""}
                onChange={(e) => updateField("emailSubject", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Message body (optional)"
                value={fields.emailBody || ""}
                onChange={(e) => updateField("emailBody", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          {tab === "sms" && (
            <div className="space-y-2.5">
              <input
                type="tel"
                placeholder="Phone number (e.g. +15551234567)"
                value={fields.smsPhone || ""}
                onChange={(e) => updateField("smsPhone", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Pre-filled SMS message"
                value={fields.smsBody || ""}
                onChange={(e) => updateField("smsBody", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        {/* Styling Options */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700">
            QR Color
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-7 w-full cursor-pointer rounded border-0 bg-transparent p-0"
            />
          </label>
          <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700">
            Background
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-7 w-full cursor-pointer rounded border-0 bg-transparent p-0"
            />
          </label>
          <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700">
            Error Correction
            <select
              value={logoFile ? "H" : ecc}
              disabled={Boolean(logoFile)}
              onChange={(e) => setEcc(e.target.value as "L" | "M" | "Q" | "H")}
              className="mt-0.5 rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </label>
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700">
            <span>Center Logo</span>
            {logoFile ? (
              <button
                type="button"
                onClick={() => setLogoFile(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                <ImageIcon className="h-3.5 w-3.5" /> Add Logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setLogoFile(f);
                  }}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Live Preview & Export */}
      <div className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

        {output ? (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <img
                src={output.pngDataUrl}
                alt="Generated QR code preview"
                className="h-52 w-52 object-contain"
              />
            </div>

            <div className="mt-4 w-full space-y-2">
              <p className="text-center text-[11px] font-medium text-slate-500">
                Static ISO QR • Never expires • 1024px PNG / Vector SVG / A4 PDF
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => triggerDownload(output.pngBlob, `freetechtools-qr-${Date.now()}.png`)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      new Blob([output.svgString], { type: "image/svg+xml" }),
                      `freetechtools-qr-${Date.now()}.svg`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> SVG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      toPdfBlob(output.pdfBytes),
                      `freetechtools-qr-${Date.now()}.pdf`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-64 items-center justify-center text-center text-xs text-slate-400">
            Enter a URL, WiFi SSID, or text on the left to generate your QR code live.
          </div>
        )}
      </div>
    </div>
  );
}
