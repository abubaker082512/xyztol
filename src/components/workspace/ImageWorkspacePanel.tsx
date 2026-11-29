"use client";

import { useEffect, useState } from "react";
import { Download, GripVertical, Loader2, Trash2 } from "lucide-react";
import type { DetectedFileInfo } from "@/lib/detect/fileDetector";
import {
  bundleFilesToZip,
  imagesOrMixedToPdf,
  processSingleRasterImage,
  type ProcessedImageResult,
  type TargetRasterFormat,
} from "@/lib/engines/imageEngine";
import { formatBytes, toPdfBlob, triggerDownload } from "@/lib/engines/utils";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ResultCard } from "./ResultCard";

interface ImageWorkspacePanelProps {
  toolId: string;
  files: DetectedFileInfo[];
  onRemoveFile: (id: string) => void;
  onAddMoreFiles: (files: FileList) => void;
  onReset: () => void;
}

const DEFAULT_FORMAT_BY_TOOL: Record<string, TargetRasterFormat> = {
  "png-to-webp": "webp",
  "webp-to-png": "png",
  "jpg-to-png": "png",
  "png-to-jpg": "jpg",
  "image-compressor": "original",
  "image-resizer": "original",
};

const RESIZE_PRESETS = [
  { label: "1080×1080 (IG Square)", w: 1080, h: 1080 },
  { label: "1200×630 (OG Share)", w: 1200, h: 630 },
  { label: "1280×720 (HD)", w: 1280, h: 720 },
  { label: "1920×1080 (Full HD)", w: 1920, h: 1080 },
];

export function ImageWorkspacePanel({
  toolId,
  files,
  onRemoveFile,
  onAddMoreFiles,
  onReset,
}: ImageWorkspacePanelProps) {
  const isImagesToPdf = toolId === "images-to-pdf";
  const isResizer = toolId === "image-resizer";

  const [format, setFormat] = useState<TargetRasterFormat>(
    DEFAULT_FORMAT_BY_TOOL[toolId] || "webp"
  );
  const [quality, setQuality] = useState(85);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [width, setWidth] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [lockRatio, setLockRatio] = useState(true);

  // Images to PDF options
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState(24);
  const [orderedPdfFiles, setOrderedPdfFiles] = useState<DetectedFileInfo[]>(files);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<ProcessedImageResult[]>([]);
  const [activeCompareId, setActiveCompareId] = useState<string | null>(null);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [pdfOutBlob, setPdfOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFormat(DEFAULT_FORMAT_BY_TOOL[toolId] || "webp");
    setPdfOutBlob(null);
    setZipBlob(null);
    setError(null);
  }, [toolId]);

  useEffect(() => {
    setOrderedPdfFiles(files);
  }, [files]);

  // Process raster images automatically when options or files change (except images-to-pdf)
  useEffect(() => {
    if (isImagesToPdf || !files.length) return;
    let cancelled = false;

    const run = async () => {
      setBusy(true);
      setError(null);
      try {
        const wNum = width ? parseInt(width, 10) : undefined;
        const hNum = height ? parseInt(height, 10) : undefined;
        const processed: ProcessedImageResult[] = [];
        for (const item of files) {
          const res = await processSingleRasterImage(item.file, {
            format,
            quality: quality / 100,
            width: wNum && wNum > 0 ? wNum : undefined,
            height: hNum && hNum > 0 ? hNum : undefined,
            bgColor,
          });
          processed.push(res);
        }

        if (cancelled) {
          processed.forEach((p) => {
            URL.revokeObjectURL(p.origUrl);
            URL.revokeObjectURL(p.outUrl);
          });
          return;
        }

        setResults((prev) => {
          prev.forEach((p) => {
            URL.revokeObjectURL(p.origUrl);
            URL.revokeObjectURL(p.outUrl);
          });
          return processed;
        });

        if (processed.length > 0) {
          setActiveCompareId(processed[0].id);
          if (isResizer && !width && !height) {
            setWidth(String(processed[0].origW));
            setHeight(String(processed[0].origH));
          }
        }

        if (processed.length > 1) {
          const zip = await bundleFilesToZip(
            processed.map((p) => ({ filename: p.outName, blob: p.outBlob }))
          );
          if (!cancelled) setZipBlob(zip);
        } else {
          setZipBlob(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Image processing failed.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [files, format, quality, bgColor, width, height, isImagesToPdf, isResizer]);

  const activeCompare = results.find((r) => r.id === activeCompareId) || results[0];

  const handleBuildPdf = async () => {
    setBusy(true);
    setError(null);
    try {
      const pdfBytes = await imagesOrMixedToPdf(
        orderedPdfFiles.map((f) => f.file),
        { pageSize, orientation, margin }
      );
      setPdfOutBlob(toPdfBlob(pdfBytes));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to build PDF.");
    } finally {
      setBusy(false);
    }
  };

  if (isImagesToPdf) {
    return (
      <div className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as "a4" | "letter" | "fit")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="a4">A4 Page</option>
              <option value="letter">US Letter</option>
              <option value="fit">Fit to Image Size</option>
            </select>
            {pageSize !== "fit" && (
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            )}
            <select
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value={0}>No Margin (0pt)</option>
              <option value={24}>Standard Margin (24pt)</option>
              <option value={48}>Wide Margin (48pt)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-slate-50">
              + Add Images
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files && onAddMoreFiles(e.target.files)}
              />
            </label>
            <button
              type="button"
              disabled={busy || !orderedPdfFiles.length}
              onClick={handleBuildPdf}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create PDF ({orderedPdfFiles.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {orderedPdfFiles.map((item, idx) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx === null || dragIdx === idx) return;
                const copy = [...orderedPdfFiles];
                const [moved] = copy.splice(dragIdx, 1);
                copy.splice(idx, 0, moved);
                setOrderedPdfFiles(copy);
                setDragIdx(null);
              }}
              className="flex cursor-grab items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {idx + 1}. {item.name}
                  </p>
                  <p className="text-[10px] text-slate-500">{formatBytes(item.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveFile(item.id)}
                className="rounded p-1 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {pdfOutBlob && (
          <ResultCard
            title="Images converted to PDF!"
            subtitle={`${orderedPdfFiles.length} file(s) stitched into a clean PDF document.`}
            primaryLabel="Download PDF"
            primaryBlob={pdfOutBlob}
            primaryFilename={`freetechtools-images-${Date.now()}.pdf`}
            onReset={onReset}
          />
        )}
      </div>
    );
  }

  const totalOrig = results.reduce((a, r) => a + r.origFile.size, 0);
  const totalOut = results.reduce((a, r) => a + r.outBlob.size, 0);
  const savedPct = totalOrig > 0 ? Math.round(((totalOrig - totalOut) / totalOrig) * 100) : 0;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Controls Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              Format:
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as TargetRasterFormat)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="webp">WebP (Smallest)</option>
                <option value="png">PNG (Lossless)</option>
                <option value="jpg">JPG (Universal)</option>
                <option value="original">Keep Original Format</option>
              </select>
            </label>

            {format !== "png" && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                Quality: {quality}%
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-32 accent-blue-600"
                />
              </label>
            )}

            {format === "jpg" && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                BG Fill:
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                />
              </label>
            )}
          </div>

          <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-slate-50">
            + Add More Images
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && onAddMoreFiles(e.target.files)}
            />
          </label>
        </div>

        {/* Resize Controls */}
        {(isResizer || width || height) && (
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3">
            <input
              type="number"
              placeholder="Width (px)"
              value={width}
              onChange={(e) => {
                const v = e.target.value;
                setWidth(v);
                const num = parseInt(v, 10);
                if (lockRatio && num > 0 && results[0]?.origW) {
                  setHeight(String(Math.round((num / results[0].origW) * results[0].origH)));
                }
              }}
              className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <span className="text-xs text-slate-400">&times;</span>
            <input
              type="number"
              placeholder="Height (px)"
              value={height}
              onChange={(e) => {
                const v = e.target.value;
                setHeight(v);
                const num = parseInt(v, 10);
                if (lockRatio && num > 0 && results[0]?.origH) {
                  setWidth(String(Math.round((num / results[0].origH) * results[0].origW)));
                }
              }}
              className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="rounded accent-blue-600"
              />
              Lock Ratio
            </label>

            <div className="flex flex-wrap gap-1.5">
              {RESIZE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setWidth(String(p.w));
                    setHeight(String(p.h));
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {busy && (
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Processing images locally...
        </div>
      )}

      {/* Interactive Before/After Slider */}
      {activeCompare && (
        <BeforeAfterSlider
          origUrl={activeCompare.origUrl}
          outUrl={activeCompare.outUrl}
          origSize={activeCompare.origFile.size}
          outSize={activeCompare.outBlob.size}
          origW={activeCompare.origW}
          origH={activeCompare.origH}
          outW={activeCompare.outW}
          outH={activeCompare.outH}
        />
      )}

      {/* Batch Cards */}
      {results.length > 1 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {results.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveCompareId(item.id)}
              className={`cursor-pointer rounded-xl border p-2.5 transition ${
                activeCompare?.id === item.id
                  ? "border-blue-500 bg-blue-50/40"
                  : "border-slate-200 bg-white"
              }`}
            >
              <img
                src={item.outUrl}
                alt={item.outName}
                className="checkerboard-bg h-24 w-full rounded object-contain"
              />
              <p className="mt-1.5 truncate text-xs font-semibold text-slate-900">{item.outName}</p>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                <span>{formatBytes(item.outBlob.size)}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerDownload(item.outBlob, item.outName);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                >
                  <Download className="h-3 w-3" /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Result Card */}
      {results.length > 0 && (
        <ResultCard
          title={
            results.length === 1
              ? `${results[0].outName} is ready!`
              : `All ${results.length} images processed!`
          }
          subtitle={
            savedPct > 0
              ? `Total size reduced from ${formatBytes(totalOrig)} to ${formatBytes(totalOut)} (${savedPct}% saved).`
              : `Total output size: ${formatBytes(totalOut)}`
          }
          primaryLabel={
            results.length === 1 ? `Download ${results[0].outName}` : "Download All (ZIP)"
          }
          primaryBlob={results.length === 1 ? results[0].outBlob : zipBlob}
          primaryFilename={
            results.length === 1
              ? results[0].outName
              : `freetechtools-images-${Date.now()}.zip`
          }
          onReset={onReset}
        />
      )}
    </div>
  );
}
