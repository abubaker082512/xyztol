"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Check, Copy, ExternalLink, FileSearch, Upload } from "lucide-react";
import {
  decodeQrFromImageData,
  scanQrFromImageFile,
  scanQrFromPdfBytes,
} from "@/lib/engines/qrEngine";
import type { DetectedFileInfo } from "@/lib/detect/fileDetector";

interface QrCameraPanelProps {
  droppedFiles?: DetectedFileInfo[];
  initialDecodedFromDrop?: string | null;
}

interface ScanResultItem {
  id: string;
  source: string;
  value: string;
}

export function QrCameraPanel({
  droppedFiles = [],
  initialDecodedFromDrop = null,
}: QrCameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanningFile, setScanningFile] = useState(false);
  const [results, setResults] = useState<ScanResultItem[]>(() =>
    initialDecodedFromDrop
      ? [{ id: "init", source: "Uploaded Image", value: initialDecodedFromDrop }]
      : []
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const addResult = (source: string, value: string) => {
    setResults((prev) => {
      if (prev.some((r) => r.value === value && r.source === source)) return prev;
      return [{ id: `${Date.now()}_${Math.random()}`, source, value }, ...prev];
    });
  };

  // Scan dropped PDF or image files automatically when routed into QR scanner
  useEffect(() => {
    if (!droppedFiles.length) return;
    let cancelled = false;

    const scanBatch = async () => {
      setScanningFile(true);
      try {
        for (const item of droppedFiles) {
          if (cancelled) break;
          if (item.kind === "pdf") {
            const matches = await scanQrFromPdfBytes(await item.file.arrayBuffer());
            matches.forEach((m) => addResult(`${item.name} (Page ${m.pageNum})`, m.data));
          } else if (["png", "jpg", "webp", "bmp", "gif"].includes(item.kind)) {
            const val = await scanQrFromImageFile(item.file);
            if (val) addResult(item.name, val);
          }
        }
      } finally {
        if (!cancelled) setScanningFile(false);
      }
    };

    scanBatch();
    return () => {
      cancelled = true;
    };
  }, [droppedFiles]);

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser or requires HTTPS.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        tickScan();
      });
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : "Could not access camera. Check browser permissions."
      );
    }
  };

  const tickScan = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = decodeQrFromImageData(imgData);
        if (decoded) {
          addResult("Live Camera", decoded);
        }
      }
    }
    rafRef.current = requestAnimationFrame(tickScan);
  };

  const handleManualFileScan = async (files: FileList | null) => {
    if (!files?.length) return;
    setScanningFile(true);
    try {
      for (const file of Array.from(files)) {
        if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
          const matches = await scanQrFromPdfBytes(await file.arrayBuffer());
          matches.forEach((m) => addResult(`${file.name} (Page ${m.pageNum})`, m.data));
        } else {
          const val = await scanQrFromImageFile(file);
          if (val) addResult(file.name, val);
        }
      }
    } finally {
      setScanningFile(false);
    }
  };

  const copyValue = (id: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isSafeUrl = (val: string) => /^https?:\/\//i.test(val.trim());

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Camera / Upload Box */}
      <div className="space-y-3 lg:col-span-6">
        <div className="relative flex h-64 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-white">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {!cameraActive && (
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <Camera className="h-10 w-10 text-blue-400" />
              <p className="text-sm font-medium text-slate-200">
                Scan with Webcam or Upload an Image / PDF
              </p>
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Camera className="h-4 w-4" /> Start Live Camera
              </button>
            </div>
          )}

          {cameraActive && (
            <button
              type="button"
              onClick={stopCamera}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <CameraOff className="h-3.5 w-3.5" /> Stop Camera
            </button>
          )}
        </div>

        {cameraError && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {cameraError}
          </p>
        )}

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/40">
          <Upload className="h-4 w-4 text-blue-600" />
          <span>{scanningFile ? "Scanning file..." : "Or upload Image / PDF to extract QR codes"}</span>
          <input
            type="file"
            multiple
            accept="image/*,application/pdf,.pdf"
            className="hidden"
            onChange={(e) => handleManualFileScan(e.target.files)}
          />
        </label>
      </div>

      {/* Results Feed */}
      <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-6">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileSearch className="h-4 w-4 text-blue-600" />
            Decoded QR Results ({results.length})
          </h4>
          {results.length > 0 && (
            <button
              type="button"
              onClick={() => setResults([])}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Clear
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            {scanningFile
              ? "Scanning uploaded document..."
              : "No QR codes decoded yet. Point a QR code at your webcam, press Ctrl+V to paste a screenshot, or drop an image/PDF."}
          </div>
        ) : (
          <ul className="space-y-2.5 overflow-y-auto max-h-64">
            {results.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span>Source: {item.source}</span>
                </div>
                <p className="mt-1 break-all font-mono text-xs text-slate-900">{item.value}</p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyValue(item.id, item.value)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </>
                    )}
                  </button>
                  {isSafeUrl(item.value) && (
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Open URL <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
