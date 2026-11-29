"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  GripVertical,
  Loader2,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { DetectedFileInfo } from "@/lib/detect/fileDetector";
import {
  addPageNumbersToPdf,
  compressPdf,
  extractPdfText,
  getPdfPageCount,
  mergePdfs,
  organizeAndRotatePdf,
  pdfToImages,
  renderPdfThumbnails,
  splitPdfBurstZip,
  splitPdfExtract,
  watermarkPdf,
  type CompressionPreset,
  type PageNumberFormat,
  type PageNumberPosition,
  type PdfThumbnail,
  type RenderedPdfPageImage,
} from "@/lib/engines/pdfEngine";
import { bundleFilesToZip } from "@/lib/engines/imageEngine";
import { formatBytes, parsePageRanges, stripExtension, toPdfBlob, triggerDownload } from "@/lib/engines/utils";
import { ResultCard } from "./ResultCard";

interface PdfWorkspacePanelProps {
  toolId: string;
  files: DetectedFileInfo[];
  onRemoveFile: (id: string) => void;
  onAddMoreFiles: (files: FileList) => void;
  onReset: () => void;
}

interface PdfMergeItem {
  id: string;
  file: File;
  pageCount: number;
}

interface PageNode extends PdfThumbnail {
  rotationDeg: number;
  selected: boolean;
}

export function PdfWorkspacePanel({
  toolId,
  files,
  onRemoveFile,
  onAddMoreFiles,
  onReset,
}: PdfWorkspacePanelProps) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultFilename, setResultFilename] = useState("");
  const [resultSubtitle, setResultSubtitle] = useState("");

  // Merge state
  const [mergeItems, setMergeItems] = useState<PdfMergeItem[]>([]);
  const [dragMergeIdx, setDragMergeIdx] = useState<number | null>(null);

  // Page Grid state (split / organize / rotate)
  const [pageNodes, setPageNodes] = useState<PageNode[]>([]);
  const [rangeInput, setRangeInput] = useState("");
  const [dragPageIdx, setDragPageIdx] = useState<number | null>(null);

  // Compress state
  const [compressPreset, setCompressPreset] = useState<CompressionPreset>("ebook");
  const [compressQuality, setCompressQuality] = useState(75);

  // Watermark state
  const [wmText, setWmText] = useState("CONFIDENTIAL");
  const [wmColor, setWmColor] = useState("#dc2626");
  const [wmOpacity, setWmOpacity] = useState(25);
  const [wmFontSize, setWmFontSize] = useState(48);
  const [wmRotation, setWmRotation] = useState(45);
  const [wmLayout, setWmLayout] = useState<"center" | "tiled">("center");

  // Page numbers state
  const [pnPosition, setPnPosition] = useState<PageNumberPosition>("bottom-center");
  const [pnFormat, setPnFormat] = useState<PageNumberFormat>("page-n-of-total");
  const [pnSkipFirst, setPnSkipFirst] = useState(false);
  const [pnFontSize, setPnFontSize] = useState(11);

  // PDF to JPG / PNG state
  const [imgScale, setImgScale] = useState<number>(2);
  const [renderedImages, setRenderedImages] = useState<RenderedPdfPageImage[]>([]);

  // Extract text state
  const [extractedText, setExtractedText] = useState<{
    pages: { pageNum: number; text: string }[];
    fullText: string;
    wordCount: number;
    charCount: number;
  } | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // Reset result when tool or files change
  useEffect(() => {
    setResultBlob(null);
    setError(null);
    setProgress(0);
    setExtractedText(null);
    setRenderedImages((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
  }, [toolId, files]);

  // Load merge metadata
  useEffect(() => {
    if (toolId !== "merge-pdf") return;
    let active = true;
    Promise.all(
      files.map(async (f) => {
        let count = 0;
        try {
          count = await getPdfPageCount(await f.file.arrayBuffer());
        } catch {
          count = 0;
        }
        return { id: f.id, file: f.file, pageCount: count };
      })
    ).then((items) => {
      if (active) setMergeItems(items);
    });
    return () => {
      active = false;
    };
  }, [toolId, files]);

  // Load page thumbnails for split / organize / rotate
  useEffect(() => {
    if (!["split-pdf", "organize-pdf", "rotate-pdf"].includes(toolId) || !files[0]) return;
    let active = true;
    setPageNodes([]);
    setBusy(true);

    files[0].file
      .arrayBuffer()
      .then((buf) =>
        renderPdfThumbnails(buf, 0.42, (thumb, total) => {
          if (!active) return;
          setPageNodes((prev) => [
            ...prev,
            { ...thumb, rotationDeg: 0, selected: true },
          ]);
          setProgress(Math.round((thumb.pageNum / total) * 100));
        })
      )
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not read PDF pages");
      })
      .finally(() => {
        if (active) {
          setBusy(false);
          setProgress(0);
        }
      });

    return () => {
      active = false;
    };
  }, [toolId, files]);

  const primaryFile = files[0]?.file;

  const runMerge = async () => {
    if (mergeItems.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bufs = await Promise.all(mergeItems.map((m) => m.file.arrayBuffer()));
      const bytes = await mergePdfs(bufs, setProgress);
      const blob = toPdfBlob(bytes);
      setResultBlob(blob);
      setResultFilename(`freetechtools-merged-${Date.now()}.pdf`);
      setResultSubtitle(`Combined ${mergeItems.length} PDFs cleanly in browser memory.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setBusy(false);
    }
  };

  const runSplitExtract = async () => {
    if (!primaryFile) return;
    const selectedNums = rangeInput.trim()
      ? parsePageRanges(rangeInput, pageNodes.length)
      : pageNodes.filter((p) => p.selected).map((p) => p.pageNum);

    if (!selectedNums.length) {
      setError("Select at least one page or enter a valid range like 1-3, 5.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const outBytes = await splitPdfExtract(await primaryFile.arrayBuffer(), selectedNums);
      setResultBlob(toPdfBlob(outBytes));
      setResultFilename(`${stripExtension(primaryFile.name)}-extracted.pdf`);
      setResultSubtitle(`Extracted ${selectedNums.length} page(s) into a clean PDF.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Split failed.");
    } finally {
      setBusy(false);
    }
  };

  const runSplitBurstZip = async () => {
    if (!primaryFile) return;
    setBusy(true);
    setError(null);
    try {
      const zipBlob = await splitPdfBurstZip(
        await primaryFile.arrayBuffer(),
        primaryFile.name,
        setProgress
      );
      setResultBlob(zipBlob);
      setResultFilename(`${stripExtension(primaryFile.name)}-all-pages.zip`);
      setResultSubtitle(`Burst all ${pageNodes.length} pages into individual PDF files.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Burst failed.");
    } finally {
      setBusy(false);
    }
  };

  const runOrganizeOrRotate = async () => {
    if (!primaryFile || !pageNodes.length) return;
    setBusy(true);
    setError(null);
    try {
      const ops = pageNodes.map((p) => ({
        sourcePage1Based: p.pageNum,
        extraRotationDeg: p.rotationDeg,
      }));
      const outBytes = await organizeAndRotatePdf(await primaryFile.arrayBuffer(), ops);
      setResultBlob(toPdfBlob(outBytes));
      setResultFilename(`${stripExtension(primaryFile.name)}-edited.pdf`);
      setResultSubtitle(`Saved ${pageNodes.length} page(s) with updated order and orientation.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save PDF.");
    } finally {
      setBusy(false);
    }
  };

  const runCompress = async () => {
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      if (files.length === 1) {
        const res = await compressPdf(
          await primaryFile.arrayBuffer(),
          compressPreset,
          compressQuality / 100,
          setProgress
        );
        const saved = Math.max(0, res.origSize - res.outSize);
        const pct = res.origSize > 0 ? Math.round((saved / res.origSize) * 100) : 0;
        setResultBlob(toPdfBlob(res.outBytes));
        setResultFilename(`${stripExtension(primaryFile.name)}-compressed.pdf`);
        setResultSubtitle(
          pct > 0
            ? `Reduced from ${formatBytes(res.origSize)} to ${formatBytes(res.outSize)} (${pct}% smaller)`
            : `Processed (${formatBytes(res.outSize)})`
        );
      } else {
        const outputs: { filename: string; blob: Blob }[] = [];
        for (let i = 0; i < files.length; i++) {
          const f = files[i].file;
          const res = await compressPdf(
            await f.arrayBuffer(),
            compressPreset,
            compressQuality / 100,
            (p) => setProgress(Math.round(((i + p / 100) / files.length) * 100))
          );
          outputs.push({
            filename: `${stripExtension(f.name)}-compressed.pdf`,
            blob: toPdfBlob(res.outBytes),
          });
        }
        const zip = await bundleFilesToZip(outputs);
        setResultBlob(zip);
        setResultFilename(`freetechtools-compressed-pdfs-${Date.now()}.zip`);
        setResultSubtitle(`Compressed ${files.length} PDF files into a ZIP archive.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const runWatermark = async () => {
    if (!primaryFile) return;
    setBusy(true);
    setError(null);
    try {
      const outBytes = await watermarkPdf(await primaryFile.arrayBuffer(), {
        text: wmText,
        colorHex: wmColor,
        opacity: wmOpacity / 100,
        fontSize: wmFontSize,
        rotationDeg: wmRotation,
        layout: wmLayout,
      });
      setResultBlob(toPdfBlob(outBytes));
      setResultFilename(`${stripExtension(primaryFile.name)}-watermarked.pdf`);
      setResultSubtitle(`Stamped "${wmText}" across all pages.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Watermark failed.");
    } finally {
      setBusy(false);
    }
  };

  const runPageNumbers = async () => {
    if (!primaryFile) return;
    setBusy(true);
    setError(null);
    try {
      const outBytes = await addPageNumbersToPdf(await primaryFile.arrayBuffer(), {
        position: pnPosition,
        format: pnFormat,
        skipFirstPage: pnSkipFirst,
        fontSize: pnFontSize,
        margin: 24,
      });
      setResultBlob(toPdfBlob(outBytes));
      setResultFilename(`${stripExtension(primaryFile.name)}-numbered.pdf`);
      setResultSubtitle("Vector page numbers added cleanly.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Adding page numbers failed.");
    } finally {
      setBusy(false);
    }
  };

  const runPdfToImg = async () => {
    if (!primaryFile) return;
    const fmt = toolId === "pdf-to-png" ? "png" : "jpg";
    setBusy(true);
    setError(null);
    try {
      const items = await pdfToImages(
        await primaryFile.arrayBuffer(),
        primaryFile.name,
        fmt,
        imgScale,
        setProgress
      );
      setRenderedImages(items);
      if (items.length === 1) {
        setResultBlob(items[0].blob);
        setResultFilename(items[0].filename);
        setResultSubtitle(`Rendered 1 page as ${fmt.toUpperCase()} (${items[0].width}×${items[0].height}px).`);
      } else {
        const zip = await bundleFilesToZip(items.map((i) => ({ filename: i.filename, blob: i.blob })));
        setResultBlob(zip);
        setResultFilename(`${stripExtension(primaryFile.name)}-${fmt}.zip`);
        setResultSubtitle(`Rendered all ${items.length} pages as ${fmt.toUpperCase()} (${imgScale}x DPI).`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF rendering failed.");
    } finally {
      setBusy(false);
    }
  };

  const runExtractText = async () => {
    if (!primaryFile) return;
    setBusy(true);
    setError(null);
    try {
      const res = await extractPdfText(await primaryFile.arrayBuffer(), setProgress);
      setExtractedText(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Text extraction failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* MERGE PDF VIEW */}
      {toolId === "merge-pdf" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">
              Drag cards to reorder PDFs ({mergeItems.length} loaded)
            </p>
            <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-slate-50">
              + Add More PDFs
              <input
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => e.target.files && onAddMoreFiles(e.target.files)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mergeItems.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragMergeIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragMergeIdx === null || dragMergeIdx === idx) return;
                  const copy = [...mergeItems];
                  const [moved] = copy.splice(dragMergeIdx, 1);
                  copy.splice(idx, 0, moved);
                  setMergeItems(copy);
                  setDragMergeIdx(null);
                }}
                className="flex cursor-grab items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xs active:cursor-grabbing"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-600">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">{item.file.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.pageCount} pages &bull; {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFile(item.id)}
                  aria-label="Remove PDF"
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={busy || mergeItems.length < 2}
            onClick={runMerge}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Merge {mergeItems.length} PDFs into One
          </button>
        </div>
      )}

      {/* SPLIT / ORGANIZE / ROTATE PAGE GRID */}
      {["split-pdf", "organize-pdf", "rotate-pdf"].includes(toolId) && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            {toolId === "split-pdf" ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="Page range (e.g. 1-3, 5) or click thumbnails"
                  className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPageNodes((prev) => prev.map((p) => ({ ...p, selected: true })))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPageNodes((prev) => prev.map((p) => ({ ...p, selected: false })))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPageNodes((prev) =>
                      prev.map((p) => ({ ...p, rotationDeg: (p.rotationDeg + 90) % 360 }))
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCw className="h-3.5 w-3.5" /> Rotate All +90°
                </button>
                <span className="text-xs text-slate-500">
                  Drag cards to reorder &bull; Click rotate or trash per page
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {toolId === "split-pdf" ? (
                <>
                  <button
                    type="button"
                    disabled={busy || !pageNodes.length}
                    onClick={runSplitExtract}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Extract Selected PDF
                  </button>
                  <button
                    type="button"
                    disabled={busy || !pageNodes.length}
                    onClick={runSplitBurstZip}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Split Every Page (ZIP)
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={busy || !pageNodes.length}
                  onClick={runOrganizeOrRotate}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Save Updated PDF
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {pageNodes.map((page, idx) => (
              <div
                key={`${page.pageNum}_${idx}`}
                draggable={toolId !== "split-pdf"}
                onDragStart={() => setDragPageIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragPageIdx === null || dragPageIdx === idx) return;
                  const copy = [...pageNodes];
                  const [moved] = copy.splice(dragPageIdx, 1);
                  copy.splice(idx, 0, moved);
                  setPageNodes(copy);
                  setDragPageIdx(null);
                }}
                onClick={() => {
                  if (toolId === "split-pdf") {
                    setPageNodes((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, selected: !p.selected } : p))
                    );
                  }
                }}
                className={`group relative flex flex-col items-center rounded-xl border p-2 transition ${
                  toolId === "split-pdf" && page.selected
                    ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-100 cursor-pointer"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                  <img
                    src={page.dataUrl}
                    alt={`Page ${page.pageNum}`}
                    className="max-h-full max-w-full object-contain transition-transform"
                    style={{ transform: `rotate(${page.rotationDeg}deg)` }}
                  />
                  {toolId === "split-pdf" && page.selected && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>

                <div className="mt-2 flex w-full items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span>Page {page.pageNum}</span>
                  {toolId !== "split-pdf" && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Move left"
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...pageNodes];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          setPageNodes(copy);
                        }}
                        className="rounded p-1 hover:bg-slate-100"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        title="Move right"
                        onClick={() => {
                          if (idx === pageNodes.length - 1) return;
                          const copy = [...pageNodes];
                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                          setPageNodes(copy);
                        }}
                        className="rounded p-1 hover:bg-slate-100"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        title="Rotate 90°"
                        onClick={() =>
                          setPageNodes((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, rotationDeg: (p.rotationDeg + 90) % 360 } : p
                            )
                          )
                        }
                        className="rounded p-1 hover:bg-slate-100 text-blue-600"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      {pageNodes.length > 1 && (
                        <button
                          type="button"
                          title="Delete page"
                          onClick={() =>
                            setPageNodes((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="rounded p-1 hover:bg-rose-50 text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPRESS PDF */}
      {toolId === "compress-pdf" && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                { id: "screen", title: "High Compression", desc: "72 DPI • Best for strict email/portal caps" },
                { id: "ebook", title: "Balanced (Recommended)", desc: "150 DPI • Crisp reading & strong savings" },
                { id: "print", title: "Light Compression", desc: "220 DPI • Sharp prints with moderate savings" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCompressPreset(opt.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  compressPreset === opt.id
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <p className="text-xs font-bold text-slate-900">{opt.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-3 text-xs font-semibold text-slate-700">
              JPEG Quality: {compressQuality}%
              <input
                type="range"
                min={40}
                max={95}
                value={compressQuality}
                onChange={(e) => setCompressQuality(Number(e.target.value))}
                className="w-40 accent-blue-600"
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={runCompress}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Compress PDF{files.length > 1 ? "s" : ""}
            </button>
          </div>
        </div>
      )}

      {/* WATERMARK PDF */}
      {toolId === "watermark-pdf" && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Watermark Text</label>
              <input
                type="text"
                value={wmText}
                onChange={(e) => setWmText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Layout</label>
              <select
                value={wmLayout}
                onChange={(e) => setWmLayout(e.target.value as "center" | "tiled")}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="center">Centered Diagonal</option>
                <option value="tiled">Tiled Grid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Color</label>
              <input
                type="color"
                value={wmColor}
                onChange={(e) => setWmColor(e.target.value)}
                className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="text-xs font-semibold text-slate-700">
              Opacity: {wmOpacity}%
              <input
                type="range"
                min={10}
                max={90}
                value={wmOpacity}
                onChange={(e) => setWmOpacity(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Font Size: {wmFontSize}pt
              <input
                type="range"
                min={18}
                max={96}
                value={wmFontSize}
                onChange={(e) => setWmFontSize(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Rotation: {wmRotation}°
              <input
                type="range"
                min={-60}
                max={60}
                value={wmRotation}
                onChange={(e) => setWmRotation(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={runWatermark}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Apply Watermark to PDF
          </button>
        </div>
      )}

      {/* ADD PAGE NUMBERS */}
      {toolId === "add-page-numbers" && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Position</label>
              <select
                value={pnPosition}
                onChange={(e) => setPnPosition(e.target.value as PageNumberPosition)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Format</label>
              <select
                value={pnFormat}
                onChange={(e) => setPnFormat(e.target.value as PageNumberFormat)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="page-n-of-total">Page 1 of N</option>
                <option value="n-slash-total">1 / N</option>
                <option value="page-n">Page 1</option>
                <option value="number">1, 2, 3...</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Font Size</label>
              <input
                type="number"
                min={8}
                max={24}
                value={pnFontSize}
                onChange={(e) => setPnFontSize(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={pnSkipFirst}
                onChange={(e) => setPnSkipFirst(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Skip cover page (start numbering on Page 2)
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={runPageNumbers}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Add Page Numbers
            </button>
          </div>
        </div>
      )}

      {/* PDF TO JPG / PNG */}
      {(toolId === "pdf-to-jpg" || toolId === "pdf-to-png") && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-700">Resolution Scale:</label>
              <select
                value={imgScale}
                onChange={(e) => setImgScale(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
              >
                <option value={1}>1x Standard (72 DPI)</option>
                <option value={2}>2x High-DPI (144 DPI)</option>
                <option value={3}>3x Ultra Crisp (216 DPI)</option>
              </select>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={runPdfToImg}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Render {toolId === "pdf-to-png" ? "PNG" : "JPG"} Pages
            </button>
          </div>

          {renderedImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {renderedImages.map((img) => (
                <div
                  key={img.pageNum}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-2.5"
                >
                  <img
                    src={img.url}
                    alt={img.filename}
                    className="h-32 w-full rounded bg-slate-100 object-contain"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">Page {img.pageNum}</span>
                    <button
                      type="button"
                      onClick={() => triggerDownload(img.blob, img.filename)}
                      className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                    >
                      <Download className="h-3 w-3" /> Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EXTRACT PDF TEXT */}
      {toolId === "extract-pdf-text" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <FileText className="h-4 w-4 text-blue-600" />
              <span>{primaryFile?.name}</span>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={runExtractText}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Extract All Text
            </button>
          </div>

          {extractedText && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-600">
                  {extractedText.pages.length} page(s) &bull; {extractedText.wordCount.toLocaleString()} words &bull; {extractedText.charCount.toLocaleString()} chars
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(extractedText.fullText);
                      setCopiedText(true);
                      setTimeout(() => setCopiedText(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedText ? "Copied!" : "Copy Text"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        new Blob([extractedText.fullText], { type: "text/plain;charset=utf-8" }),
                        `${stripExtension(primaryFile?.name || "document")}.txt`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" /> Download .TXT
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                rows={9}
                value={extractedText.fullText || "(No selectable text layer detected on this PDF.)"}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800"
              />
            </div>
          )}
        </div>
      )}

      {/* PROGRESS BAR */}
      {busy && progress > 0 && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* READY DOWNLOAD + ADSENSE COMPANION */}
      {resultBlob && (
        <ResultCard
          title="Your PDF output is ready!"
          subtitle={resultSubtitle}
          primaryLabel={`Download ${resultFilename.endsWith(".zip") ? "ZIP Archive" : "PDF"}`}
          primaryBlob={resultBlob}
          primaryFilename={resultFilename}
          onReset={onReset}
        />
      )}
    </div>
  );
}
