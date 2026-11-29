"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { formatBytes } from "@/lib/engines/utils";

interface BeforeAfterSliderProps {
  origUrl: string;
  outUrl: string;
  origSize: number;
  outSize: number;
  origW: number;
  origH: number;
  outW: number;
  outH: number;
}

export function BeforeAfterSlider({
  origUrl,
  outUrl,
  origSize,
  outSize,
  origW,
  origH,
  outW,
  outH,
}: BeforeAfterSliderProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updatePos = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
    setPct(next);
  };

  const diffPct = origSize > 0 ? Math.round(((origSize - outSize) / origSize) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
            Original: {formatBytes(origSize)} ({origW}&times;{origH})
          </span>
          <span className="rounded-md bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
            Output: {formatBytes(outSize)} ({outW}&times;{outH})
          </span>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            diffPct > 0
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          {diffPct > 0
            ? `${diffPct}% Smaller (${formatBytes(origSize - outSize)} saved)`
            : `${formatBytes(outSize)}`}
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updatePos(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updatePos(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="checkerboard-bg relative h-72 w-full cursor-ew-resize select-none overflow-hidden rounded-lg border border-slate-200 touch-none"
      >
        <img
          src={origUrl}
          alt="Original preview"
          className="pointer-events-none h-full w-full object-contain"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${pct}%)` }}
        >
          <img
            src={outUrl}
            alt="Converted output preview"
            className="h-full w-full object-contain"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-3 top-3 rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-semibold text-white">
          Before
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded bg-blue-600/85 px-2 py-0.5 text-[11px] font-semibold text-white">
          After
        </span>

        {/* Divider handle */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-blue-600 shadow"
          style={{ left: `${pct}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-blue-600 bg-white text-blue-600 shadow-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
