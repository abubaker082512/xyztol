"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Loader2 } from "lucide-react";
import type { DetectedFileInfo } from "@/lib/detect/fileDetector";
import {
  buildMultiSizeIco,
  convertHeicFiles,
  convertPsdFiles,
  imagesToPsd,
  svgTextToRaster,
  traceImageToSvg,
  type HeicConvertedItem,
  type IcoFramePreview,
  type ParsedPsdOutput,
  type VectorPresetKey,
} from "@/lib/engines/designEngine";
import { bundleFilesToZip } from "@/lib/engines/imageEngine";
import { formatBytes, triggerDownload } from "@/lib/engines/utils";
import { ResultCard } from "./ResultCard";

interface DesignWorkspacePanelProps {
  toolId: string;
  files: DetectedFileInfo[];
  onReset: () => void;
}

const ICO_SIZES = [16, 32, 48, 64, 128, 256];

export function DesignWorkspacePanel({
  toolId,
  files,
  onReset,
}: DesignWorkspacePanelProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // HEIC state
  const [heicFormat, setHeicFormat] = useState<"jpg" | "png" | "webp">("jpg");
  const [heicQuality, setHeicQuality] = useState(88);
  const [heicOutputs, setHeicOutputs] = useState<HeicConvertedItem[]>([]);

  // JPG to PSD state
  const [psdPackMode, setPsdPackMode] = useState<"multilayer" | "separate">("multilayer");
  const [psdIncludeBg, setPsdIncludeBg] = useState(false);
  const [psdOutBlob, setPsdOutBlob] = useState<Blob | null>(null);
  const [psdOutName, setPsdOutName] = useState("");

  // PSD to PNG state
  const [psdExportFmt, setPsdExportFmt] = useState<"png" | "jpg" | "webp">("png");
  const [parsedPsds, setParsedPsds] = useState<ParsedPsdOutput[]>([]);

  // Image to SVG state
  const [vectorPreset, setVectorPreset] = useState<VectorPresetKey>("logo");
  const [vectorColors, setVectorColors] = useState(8);
  const [vectorResult, setVectorResult] = useState<{
    svgString: string;
    pathCount: number;
    byteSize: number;
    filename: string;
  } | null>(null);
  const [copiedSvg, setCopiedSvg] = useState(false);

  // SVG to PNG state
  const [svgScale, setSvgScale] = useState(2);
  const [svgFmt, setSvgFmt] = useState<"png" | "jpg" | "webp">("png");
  const [svgBgMode, setSvgBgMode] = useState<"transparent" | "solid">("transparent");
  const [svgBgColor, setSvgBgColor] = useState("#ffffff");
  const [svgPasteInput, setSvgPasteInput] = useState("");
  const [svgRasters, setSvgRasters] = useState<
    { outBlob: Blob; outUrl: string; outName: string; outW: number; outH: number }[]
  >([]);

  // Image to ICO state
  const [selectedIcoSizes, setSelectedIcoSizes] = useState<number[]>([16, 32, 48, 64, 128]);
  const [icoResult, setIcoResult] = useState<{
    icoBlob: Blob;
    frames: IcoFramePreview[];
    filename: string;
  } | null>(null);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const [zipBlob, setZipBlob] = useState<Blob | null>(null);

  useEffect(() => {
    setError(null);
    setZipBlob(null);
    setPsdOutBlob(null);
  }, [toolId, files]);

  // Auto-run HEIC conversion
  useEffect(() => {
    if (toolId !== "heic-to-jpg" || !files.length) return;
    let cancelled = false;
    setBusy(true);
    convertHeicFiles(
      files.map((f) => f.file),
      heicFormat,
      heicQuality / 100
    )
      .then(async (items) => {
        if (cancelled) return;
        setHeicOutputs(items);
        if (items.length > 1) {
          const zip = await bundleFilesToZip(
            items.map((i) => ({ filename: i.outName, blob: i.outBlob }))
          );
          if (!cancelled) setZipBlob(zip);
        }
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "HEIC error"))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [toolId, files, heicFormat, heicQuality]);

  // Auto-run PSD to PNG
  useEffect(() => {
    if (toolId !== "psd-to-png" || !files.length) return;
    let cancelled = false;
    setBusy(true);
    convertPsdFiles(
      files.map((f) => f.file),
      psdExportFmt
    )
      .then(async (items) => {
        if (cancelled) return;
        setParsedPsds(items);
        if (items.length > 1) {
          const zip = await bundleFilesToZip(
            items.map((i) => ({ filename: i.outName, blob: i.outBlob }))
          );
          if (!cancelled) setZipBlob(zip);
        }
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "PSD parse error"))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [toolId, files, psdExportFmt]);

  // Auto-run Image to SVG
  useEffect(() => {
    if (toolId !== "image-to-svg" || !files[0]) return;
    let cancelled = false;
    setBusy(true);
    traceImageToSvg(files[0].file, vectorPreset, vectorColors)
      .then((res) => !cancelled && setVectorResult(res))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "Vector error"))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [toolId, files, vectorPreset, vectorColors]);

  // Auto-run SVG to PNG for dropped files
  useEffect(() => {
    if (toolId !== "svg-to-png" || !files.length) return;
    let cancelled = false;
    setBusy(true);
    Promise.all(
      files.map(async (f) => {
        const text = await f.file.text();
        return await svgTextToRaster(text, f.name, {
          scale: svgScale,
          format: svgFmt,
          bgMode: svgBgMode,
          bgColor: svgBgColor,
        });
      })
    )
      .then(async (items) => {
        if (cancelled) return;
        setSvgRasters(items);
        if (items.length > 1) {
          const zip = await bundleFilesToZip(
            items.map((i) => ({ filename: i.outName, blob: i.outBlob }))
          );
          if (!cancelled) setZipBlob(zip);
        }
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "SVG render error"))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [toolId, files, svgScale, svgFmt, svgBgMode, svgBgColor]);

  // Auto-run Image to ICO
  useEffect(() => {
    if (toolId !== "image-to-ico" || !files[0] || !selectedIcoSizes.length) return;
    let cancelled = false;
    setBusy(true);
    buildMultiSizeIco(files[0].file, selectedIcoSizes)
      .then((res) => !cancelled && setIcoResult(res))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "ICO error"))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [toolId, files, selectedIcoSizes]);

  const handleCreatePsd = async () => {
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      const res = await imagesToPsd(
        files.map((f) => f.file),
        { packMode: psdPackMode, includeBg: psdIncludeBg }
      );
      setPsdOutBlob(res.blob);
      setPsdOutName(res.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PSD build error");
    } finally {
      setBusy(false);
    }
  };

  const handleRenderPastedSvg = async () => {
    if (!svgPasteInput.includes("<svg")) {
      setError("Please paste valid <svg>...</svg> markup.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await svgTextToRaster(svgPasteInput, "pasted-vector.svg", {
        scale: svgScale,
        format: svgFmt,
        bgMode: svgBgMode,
        bgColor: svgBgColor,
      });
      setSvgRasters([res]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render pasted SVG.");
    } finally {
      setBusy(false);
    }
  };

  const faviconSnippet = `<link rel="icon" type="image/x-icon" href="/favicon.ico">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">`;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      {busy && (
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Running local conversion engine...
        </div>
      )}

      {/* HEIC TO JPG */}
      {toolId === "heic-to-jpg" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              Output:
              <select
                value={heicFormat}
                onChange={(e) => setHeicFormat(e.target.value as "jpg" | "png" | "webp")}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              Quality: {heicQuality}%
              <input
                type="range"
                min={40}
                max={100}
                value={heicQuality}
                onChange={(e) => setHeicQuality(Number(e.target.value))}
                className="w-32 accent-blue-600"
              />
            </label>
          </div>

          {heicOutputs.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {heicOutputs.map((item) => (
                  <div key={item.outName} className="rounded-xl border border-slate-200 bg-white p-2.5">
                    <img src={item.outUrl} alt={item.outName} className="h-28 w-full rounded object-contain" />
                    <p className="mt-1.5 truncate text-xs font-semibold text-slate-900">{item.outName}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{formatBytes(item.outBlob.size)}</span>
                      <button
                        type="button"
                        onClick={() => triggerDownload(item.outBlob, item.outName)}
                        className="font-semibold text-blue-600 hover:underline"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <ResultCard
                title={`Converted ${heicOutputs.length} HEIC photo(s)!`}
                primaryLabel={heicOutputs.length === 1 ? `Download ${heicOutputs[0].outName}` : "Download All (ZIP)"}
                primaryBlob={heicOutputs.length === 1 ? heicOutputs[0].outBlob : zipBlob}
                primaryFilename={heicOutputs.length === 1 ? heicOutputs[0].outName : `heic-converted-${Date.now()}.zip`}
                onReset={onReset}
              />
            </>
          )}
        </div>
      )}

      {/* JPG TO PSD */}
      {toolId === "jpg-to-psd" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <select
                value={psdPackMode}
                onChange={(e) => setPsdPackMode(e.target.value as "multilayer" | "separate")}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
              >
                <option value="multilayer">Combine into Multi-Layer PSD</option>
                <option value="separate">Separate PSD per Image (ZIP)</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={psdIncludeBg}
                  onChange={(e) => setPsdIncludeBg(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                Include White Background Layer
              </label>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleCreatePsd}
              className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Build Photoshop .PSD ({files.length} layer{files.length > 1 ? "s" : ""})
            </button>
          </div>

          {psdOutBlob && (
            <ResultCard
              title="Layered Photoshop .PSD ready!"
              primaryLabel={`Download ${psdOutName}`}
              primaryBlob={psdOutBlob}
              primaryFilename={psdOutName}
              onReset={onReset}
            />
          )}
        </div>
      )}

      {/* PSD TO PNG */}
      {toolId === "psd-to-png" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="text-xs font-semibold text-slate-700">Export Format:</label>
            <select
              value={psdExportFmt}
              onChange={(e) => setPsdExportFmt(e.target.value as "png" | "jpg" | "webp")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="png">PNG (Lossless)</option>
              <option value="webp">WebP</option>
              <option value="jpg">JPG</option>
            </select>
          </div>

          {parsedPsds.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {parsedPsds.map((item) => (
                  <div key={item.filename} className="rounded-xl border border-slate-200 bg-white p-3">
                    <img
                      src={item.outUrl}
                      alt={item.outName}
                      className="checkerboard-bg h-44 w-full rounded-lg object-contain"
                    />
                    <p className="mt-2 text-xs font-bold text-slate-900">{item.outName}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.width}&times;{item.height}px &bull; {item.layerCount} layers
                    </p>
                    {item.layerNames.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.layerNames.map((ln, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                          >
                            {ln}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <ResultCard
                title="PSD decoded successfully!"
                primaryLabel={parsedPsds.length === 1 ? `Download ${parsedPsds[0].outName}` : "Download All (ZIP)"}
                primaryBlob={parsedPsds.length === 1 ? parsedPsds[0].outBlob : zipBlob}
                primaryFilename={parsedPsds.length === 1 ? parsedPsds[0].outName : `psd-exports-${Date.now()}.zip`}
                onReset={onReset}
              />
            </>
          )}
        </div>
      )}

      {/* IMAGE TO SVG */}
      {toolId === "image-to-svg" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <select
              value={vectorPreset}
              onChange={(e) => setVectorPreset(e.target.value as VectorPresetKey)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="logo">Logo / Icon</option>
              <option value="lineart">Line Art (Black &amp; White)</option>
              <option value="detailed">Detailed Illustration</option>
              <option value="poster">Posterized Flat</option>
              <option value="pixel">Pixel Art</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              Palette Colors: {vectorColors}
              <input
                type="range"
                min={2}
                max={24}
                value={vectorColors}
                onChange={(e) => setVectorColors(Number(e.target.value))}
                className="w-32 accent-blue-600"
              />
            </label>
          </div>

          {vectorResult && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {vectorResult.pathCount.toLocaleString()} scalable paths &bull;{" "}
                    {formatBytes(vectorResult.byteSize)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(vectorResult.svgString);
                      setCopiedSvg(true);
                      setTimeout(() => setCopiedSvg(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                  >
                    {copiedSvg ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSvg ? "Copied SVG" : "Copy SVG Code"}
                  </button>
                </div>
                <div
                  className="checkerboard-bg flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 p-4 [&>svg]:max-h-full [&>svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: vectorResult.svgString }}
                />
              </div>
              <ResultCard
                title="Vector SVG ready!"
                primaryLabel={`Download ${vectorResult.filename}`}
                primaryBlob={new Blob([vectorResult.svgString], { type: "image/svg+xml" })}
                primaryFilename={vectorResult.filename}
                onReset={onReset}
              />
            </>
          )}
        </div>
      )}

      {/* SVG TO PNG */}
      {toolId === "svg-to-png" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <select
              value={svgScale}
              onChange={(e) => setSvgScale(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value={1}>1x Scale</option>
              <option value={2}>2x Retina</option>
              <option value={4}>4x Ultra-HD</option>
              <option value={8}>8x Print</option>
            </select>
            <select
              value={svgFmt}
              onChange={(e) => setSvgFmt(e.target.value as "png" | "jpg" | "webp")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
              <option value="jpg">JPG</option>
            </select>
            <select
              value={svgBgMode}
              onChange={(e) => setSvgBgMode(e.target.value as "transparent" | "solid")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="transparent">Transparent BG</option>
              <option value="solid">Solid Fill BG</option>
            </select>
            {svgBgMode === "solid" && (
              <input
                type="color"
                value={svgBgColor}
                onChange={(e) => setSvgBgColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-slate-300"
              />
            )}
          </div>

          {!files.length && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
              <label className="block text-xs font-semibold text-slate-700">
                Or paste raw &lt;svg&gt;...&lt;/svg&gt; markup
              </label>
              <textarea
                rows={4}
                value={svgPasteInput}
                onChange={(e) => setSvgPasteInput(e.target.value)}
                placeholder='<svg viewBox="0 0 24 24">...</svg>'
                className="w-full rounded-lg border border-slate-300 p-2.5 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleRenderPastedSvg}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Render Pasted SVG
              </button>
            </div>
          )}

          {svgRasters.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {svgRasters.map((r) => (
                  <div key={r.outName} className="rounded-xl border border-slate-200 bg-white p-2.5">
                    <img
                      src={r.outUrl}
                      alt={r.outName}
                      className="checkerboard-bg h-28 w-full rounded object-contain"
                    />
                    <p className="mt-1.5 truncate text-xs font-semibold">{r.outName}</p>
                    <p className="text-[11px] text-slate-500">
                      {r.outW}&times;{r.outH}px &bull; {formatBytes(r.outBlob.size)}
                    </p>
                  </div>
                ))}
              </div>
              <ResultCard
                title="SVG rasterized cleanly!"
                primaryLabel={svgRasters.length === 1 ? `Download ${svgRasters[0].outName}` : "Download All (ZIP)"}
                primaryBlob={svgRasters.length === 1 ? svgRasters[0].outBlob : zipBlob}
                primaryFilename={svgRasters.length === 1 ? svgRasters[0].outName : `svg-renders-${Date.now()}.zip`}
                onReset={onReset}
              />
            </>
          )}
        </div>
      )}

      {/* IMAGE TO ICO */}
      {toolId === "image-to-ico" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <span className="text-xs font-semibold text-slate-700">Include ICO Sizes:</span>
            {ICO_SIZES.map((sz) => {
              const checked = selectedIcoSizes.includes(sz);
              return (
                <label
                  key={sz}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedIcoSizes((prev) =>
                        checked ? prev.filter((x) => x !== sz) : [...prev, sz]
                      )
                    }
                    className="accent-blue-600"
                  />
                  {sz}&times;{sz}
                </label>
              );
            })}
          </div>

          {icoResult && (
            <>
              <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
                {icoResult.frames.map((f) => (
                  <div key={f.size} className="flex flex-col items-center gap-1.5">
                    <div className="checkerboard-bg flex h-20 w-20 items-center justify-center rounded-lg border border-slate-200 p-2">
                      <img
                        src={f.dataUrl}
                        alt={`${f.size}px icon`}
                        width={Math.min(f.size, 64)}
                        height={Math.min(f.size, 64)}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">
                      {f.size}&times;{f.size}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-slate-100">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300">
                    HTML &lt;head&gt; Favicon Tags
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(faviconSnippet);
                      setCopiedHtml(true);
                      setTimeout(() => setCopiedHtml(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
                  >
                    <Download className="h-3 w-3" /> {copiedHtml ? "Copied!" : "Copy HTML"}
                  </button>
                </div>
                <pre className="overflow-x-auto text-[11px] text-emerald-300">{faviconSnippet}</pre>
              </div>

              <ResultCard
                title={`Multi-size ${icoResult.filename} ready!`}
                subtitle={`Contains ${icoResult.frames.length} embedded PNG-compressed icon frames.`}
                primaryLabel={`Download ${icoResult.filename}`}
                primaryBlob={icoResult.icoBlob}
                primaryFilename={icoResult.filename}
                onReset={onReset}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
