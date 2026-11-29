"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  FileUp,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { TOOLS_BY_ID } from "@/config/tools";
import {
  analyzeBatch,
  inspectFile,
  type DetectedFileInfo,
} from "@/lib/detect/fileDetector";
import { scanQrFromImageFile } from "@/lib/engines/qrEngine";
import { formatBytes } from "@/lib/engines/utils";
import { PdfWorkspacePanel } from "./PdfWorkspacePanel";
import { ImageWorkspacePanel } from "./ImageWorkspacePanel";
import { DesignWorkspacePanel } from "./DesignWorkspacePanel";
import { QrStudioPanel } from "./QrStudioPanel";
import { QrCameraPanel } from "./QrCameraPanel";

interface SmartWorkspaceProps {
  initialToolId?: string;
}

type StageMode = "idle" | "files" | "qr-studio" | "qr-scanner";

export function SmartWorkspace({ initialToolId }: SmartWorkspaceProps) {
  const initialTool = initialToolId ? TOOLS_BY_ID[initialToolId] : undefined;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stageMode, setStageMode] = useState<StageMode>(() => {
    if (initialTool?.entryMode === "qr-studio") return "qr-studio";
    if (initialTool?.entryMode === "qr-scanner") return "qr-scanner";
    return "idle";
  });

  const [files, setFiles] = useState<DetectedFileInfo[]>([]);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(initialToolId || null);
  const [dragActive, setDragActive] = useState(false);
  const [quickInputText, setQuickInputText] = useState("");
  const [qrStudioSeedText, setQrStudioSeedText] = useState("");
  const [detectedQrPayload, setDetectedQrPayload] = useState<string | null>(null);
  const [copiedQr, setCopiedQr] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);

  const batchAnalysis = useMemo(
    () => analyzeBatch(files, selectedToolId || initialToolId),
    [files, selectedToolId, initialToolId]
  );

  // Determine the active tool when files are loaded
  const activeToolId = useMemo(() => {
    if (stageMode !== "files") return selectedToolId;
    if (selectedToolId && batchAnalysis.suggestedToolIds.includes(selectedToolId)) {
      return selectedToolId;
    }
    return batchAnalysis.primaryToolId;
  }, [stageMode, selectedToolId, batchAnalysis]);

  const handleFilesAdded = useCallback(
    async (incoming: FileList | File[], append = false) => {
      setDetectError(null);
      const arr = Array.from(incoming);
      if (!arr.length) return;

      const inspected = await Promise.all(arr.map((f) => inspectFile(f)));
      const nextFiles = append ? [...files, ...inspected] : inspected;
      const nextAnalysis = analyzeBatch(nextFiles, selectedToolId || initialToolId);

      if (nextAnalysis.batchKind === "unsupported") {
        setDetectError(
          "One or more files had an unsupported format. Supported: PDF, PNG, JPG, WebP, HEIC, SVG, PSD."
        );
        return;
      }

      setFiles(nextFiles);
      setDetectedQrPayload(null);

      // If initial tool was qr-scanner, keep user inside qr-scanner for dropped images/PDFs
      if (initialToolId === "qr-code-scanner" || stageMode === "qr-scanner") {
        setStageMode("qr-scanner");
      } else {
        setStageMode("files");
        if (nextAnalysis.primaryToolId) {
          setSelectedToolId(nextAnalysis.primaryToolId);
        }
      }

      // Silent auto-QR check whenever raster images are dropped
      const firstRaster = nextFiles.find((f) =>
        ["png", "jpg", "webp", "bmp", "gif"].includes(f.kind)
      );
      if (firstRaster) {
        scanQrFromImageFile(firstRaster.file)
          .then((payload) => {
            if (payload) setDetectedQrPayload(payload);
          })
          .catch(() => {});
      }
    },
    [files, initialToolId, selectedToolId, stageMode]
  );

  // Global Ctrl+V clipboard paste support (images or text/URLs)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f) pastedFiles.push(f);
        }
      }
      if (pastedFiles.length > 0) {
        e.preventDefault();
        handleFilesAdded(pastedFiles, stageMode === "files");
        return;
      }

      if (!isTextInput && stageMode === "idle") {
        const text = e.clipboardData?.getData("text/plain")?.trim();
        if (text) {
          if (text.includes("<svg")) {
            const svgFile = new File([text], "pasted-vector.svg", {
              type: "image/svg+xml",
            });
            handleFilesAdded([svgFile], false);
          } else {
            setQrStudioSeedText(text);
            setStageMode("qr-studio");
          }
        }
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFilesAdded, stageMode]);

  const resetAll = () => {
    setFiles([]);
    setDetectedQrPayload(null);
    setDetectError(null);
    setQuickInputText("");
    setSelectedToolId(initialToolId || null);
    if (initialTool?.entryMode === "qr-studio") setStageMode("qr-studio");
    else if (initialTool?.entryMode === "qr-scanner") setStageMode("qr-scanner");
    else setStageMode("idle");
  };

  const handleRemoveFile = (id: string) => {
    const remaining = files.filter((f) => f.id !== id);
    if (!remaining.length) {
      resetAll();
    } else {
      setFiles(remaining);
    }
  };

  const handleQuickTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = quickInputText.trim();
    if (!val) return;
    if (val.includes("<svg")) {
      const svgFile = new File([val], "pasted-vector.svg", { type: "image/svg+xml" });
      handleFilesAdded([svgFile], false);
      return;
    }
    setQrStudioSeedText(val);
    setStageMode("qr-studio");
  };

  const activeToolDef = activeToolId ? TOOLS_BY_ID[activeToolId] : undefined;

  return (
    <section
      aria-label="Unified Smart Tool Workspace"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      {/* Top Workspace Header Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (files.length) setStageMode("files");
              else setStageMode("idle");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stageMode === "idle" || stageMode === "files"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FileUp className="h-3.5 w-3.5" />
            Smart File Drop
          </button>

          <button
            type="button"
            onClick={() => setStageMode("qr-studio")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stageMode === "qr-studio"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            Create QR Code
          </button>

          <button
            type="button"
            onClick={() => setStageMode("qr-scanner")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stageMode === "qr-scanner"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Scan QR (Camera / File)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Processed 100% in your browser
          </span>
          {stageMode !== "idle" && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      {detectError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {detectError}
        </div>
      )}

      {/* MODE 1: IDLE UNIVERSAL DROPZONE + QUICK URL-TO-QR BAR */}
      {stageMode === "idle" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFilesAdded(e.dataTransfer.files, false);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 text-center transition sm:py-12 ${
            dragActive
              ? "border-blue-600 bg-blue-50/70"
              : "border-slate-300 bg-slate-50/50 hover:border-blue-400"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple={initialTool ? initialTool.multiple : true}
            accept={
              initialTool?.acceptAttr ||
              "application/pdf,.pdf,image/*,.heic,.heif,.psd,.svg"
            }
            className="hidden"
            onChange={(e) => {
              if (e.target.files) handleFilesAdded(e.target.files, false);
              e.target.value = "";
            }}
          />

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
            <Upload className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900 sm:text-xl">
            {initialTool
              ? `Drop files for ${initialTool.shortName} (or any file to auto-detect)`
              : "Drop any PDF, Image, HEIC, PSD, or SVG here"}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-slate-600">
            We automatically inspect the file type inside your browser and offer the exact conversions you need. Press <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold">Ctrl+V</kbd> to paste screenshots or links.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Upload className="h-4 w-4" />
              Select Files from Device
            </button>

            <button
              type="button"
              onClick={() => setStageMode("qr-scanner")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Camera className="h-4 w-4 text-blue-600" />
              Scan QR with Camera
            </button>
          </div>

          {/* Instant URL / Text -> QR Bar */}
          <form
            onSubmit={handleQuickTextSubmit}
            className="mt-6 flex w-full max-w-lg items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
          >
            <QrCode className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={quickInputText}
              onChange={(e) => setQuickInputText(e.target.value)}
              placeholder="Or paste any URL / text to generate a QR code..."
              className="w-full bg-transparent px-1 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Make QR
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
            {["PDF", "PNG", "JPG", "WebP", "HEIC", "PSD", "SVG", "QR"].map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-slate-600"
              >
                {fmt}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: DETECTED FILES + CONTEXT-AWARE ACTION PICKER */}
      {stageMode === "files" && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilesAdded(e.dataTransfer.files, true);
          }}
          className="space-y-5"
        >
          {/* Auto-Detection Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                  {batchAnalysis.summaryLabel}
                </p>
                <p className="text-xs text-slate-600">
                  {files.length === 1
                    ? `${files[0].name} (${formatBytes(files[0].size)})`
                    : `${files.length} files queued`}
                  {" — "}choose what you want to do below:
                </p>
              </div>
            </div>

            <label className="cursor-pointer rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">
              + Drop / Add More Files
              <input
                type="file"
                multiple
                accept="application/pdf,.pdf,image/*,.heic,.heif,.psd,.svg"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFilesAdded(e.target.files, true);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          {/* Automatic QR Code Detection Banner on Images */}
          {detectedQrPayload && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <QrCode className="h-4 w-4" /> QR Code Automatically Detected Inside Image:
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-slate-900">
                  {detectedQrPayload}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(detectedQrPayload);
                    setCopiedQr(true);
                    setTimeout(() => setCopiedQr(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  {copiedQr ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedQr ? "Copied" : "Copy"}
                </button>
                {/^https?:\/\//i.test(detectedQrPayload) && (
                  <a
                    href={detectedQrPayload}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Action Picker Pills */}
          <div className="flex flex-wrap gap-2">
            {batchAnalysis.suggestedToolIds.map((id) => {
              const t = TOOLS_BY_ID[id];
              if (!t) return null;
              const active = activeToolId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === "qr-code-scanner") {
                      setStageMode("qr-scanner");
                    } else {
                      setSelectedToolId(id);
                    }
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-white"
                  }`}
                >
                  {t.shortName}
                </button>
              );
            })}
          </div>

          {/* Active Conversion Panel */}
          {activeToolDef && activeToolDef.category === "pdf" && (
            <PdfWorkspacePanel
              toolId={activeToolDef.id}
              files={files}
              onRemoveFile={handleRemoveFile}
              onAddMoreFiles={(fl) => handleFilesAdded(fl, true)}
              onReset={resetAll}
            />
          )}

          {activeToolDef && activeToolDef.category === "image" && (
            <ImageWorkspacePanel
              toolId={activeToolDef.id}
              files={files}
              onRemoveFile={handleRemoveFile}
              onAddMoreFiles={(fl) => handleFilesAdded(fl, true)}
              onReset={resetAll}
            />
          )}

          {activeToolDef && activeToolDef.category === "design" && (
            <DesignWorkspacePanel
              toolId={activeToolDef.id}
              files={files}
              onReset={resetAll}
            />
          )}
        </div>
      )}

      {/* MODE 3: QR GENERATOR STUDIO */}
      {stageMode === "qr-studio" && <QrStudioPanel initialText={qrStudioSeedText} />}

      {/* MODE 4: QR CAMERA / FILE SCANNER */}
      {stageMode === "qr-scanner" && (
        <QrCameraPanel
          droppedFiles={files}
          initialDecodedFromDrop={detectedQrPayload}
        />
      )}
    </section>
  );
}
