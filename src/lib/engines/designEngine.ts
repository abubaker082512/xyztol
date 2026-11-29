import { getAgPsd, getHeic2Any, getImageTracer, getJSZip } from "./loader";
import { loadImageFromFile, stripExtension } from "./utils";

/* ==========================================================================
   1. IMAGE TO PSD (Single or Multi-Layer Photoshop .PSD)
   ========================================================================== */
export async function imagesToPsd(
  files: File[],
  options: { packMode: "multilayer" | "separate"; includeBg: boolean }
): Promise<{ blob: Blob; filename: string; layerCount: number }> {
  const { writePsd } = await getAgPsd();
  const loaded = await Promise.all(files.map((f) => loadImageFromFile(f)));

  try {
    if (options.packMode === "multilayer" || files.length === 1) {
      const maxW = Math.max(...loaded.map((l) => l.width));
      const maxH = Math.max(...loaded.map((l) => l.height));

      const compCanvas = document.createElement("canvas");
      compCanvas.width = maxW;
      compCanvas.height = maxH;
      const compCtx = compCanvas.getContext("2d")!;

      const children: { name: string; canvas: HTMLCanvasElement; top: number; left: number }[] = [];

      if (options.includeBg) {
        const bgC = document.createElement("canvas");
        bgC.width = maxW;
        bgC.height = maxH;
        const bgCtx = bgC.getContext("2d")!;
        bgCtx.fillStyle = "#ffffff";
        bgCtx.fillRect(0, 0, maxW, maxH);
        compCtx.drawImage(bgC, 0, 0);
        children.push({ name: "Background", canvas: bgC, top: 0, left: 0 });
      }

      loaded.forEach((item, idx) => {
        const lc = document.createElement("canvas");
        lc.width = item.width;
        lc.height = item.height;
        lc.getContext("2d")!.drawImage(item.img, 0, 0);
        const left = Math.round((maxW - item.width) / 2);
        const top = Math.round((maxH - item.height) / 2);
        compCtx.drawImage(lc, left, top);
        children.push({
          name: stripExtension(files[idx].name) || `Layer ${idx + 1}`,
          canvas: lc,
          top,
          left,
        });
      });

      const buffer = writePsd({
        width: maxW,
        height: maxH,
        canvas: compCanvas,
        children,
      });

      const filename =
        files.length === 1
          ? `${stripExtension(files[0].name)}.psd`
          : `freetechtools-${files.length}-layers.psd`;

      return {
        blob: new Blob([buffer], { type: "application/octet-stream" }),
        filename,
        layerCount: children.length,
      };
    } else {
      const JSZip = await getJSZip();
      const zip = new JSZip();
      for (let i = 0; i < loaded.length; i++) {
        const item = loaded[i];
        const c = document.createElement("canvas");
        c.width = item.width;
        c.height = item.height;
        c.getContext("2d")!.drawImage(item.img, 0, 0);
        const buf = writePsd({
          width: item.width,
          height: item.height,
          canvas: c,
          children: [{ name: stripExtension(files[i].name), canvas: c, top: 0, left: 0 }],
        });
        zip.file(`${stripExtension(files[i].name)}.psd`, buf);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      return {
        blob: zipBlob,
        filename: `freetechtools-psd-batch-${Date.now()}.zip`,
        layerCount: files.length,
      };
    }
  } finally {
    loaded.forEach((l) => URL.revokeObjectURL(l.url));
  }
}

/* ==========================================================================
   2. PSD TO PNG / JPG / WEBP
   ========================================================================== */
export interface ParsedPsdOutput {
  filename: string;
  width: number;
  height: number;
  layerCount: number;
  layerNames: string[];
  outBlob: Blob;
  outUrl: string;
  outName: string;
}

export async function convertPsdFiles(
  files: File[],
  format: "png" | "jpg" | "webp"
): Promise<ParsedPsdOutput[]> {
  const { readPsd } = await getAgPsd();
  const mime = format === "jpg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
  const results: ParsedPsdOutput[] = [];

  for (const file of files) {
    const buf = await file.arrayBuffer();
    const psd = readPsd(buf);

    let srcCanvas = psd.canvas;
    if (!srcCanvas) {
      srcCanvas = document.createElement("canvas");
      srcCanvas.width = psd.width;
      srcCanvas.height = psd.height;
      const ctx = srcCanvas.getContext("2d")!;
      const drawChildren = (list?: typeof psd.children) => {
        if (!list) return;
        for (const layer of list) {
          if (layer.hidden) continue;
          if (layer.children) drawChildren(layer.children);
          else if (layer.canvas) {
            ctx.drawImage(layer.canvas, layer.left || 0, layer.top || 0);
          }
        }
      };
      drawChildren(psd.children);
    }

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = srcCanvas.width;
    exportCanvas.height = srcCanvas.height;
    const ectx = exportCanvas.getContext("2d")!;
    if (mime === "image/jpeg") {
      ectx.fillStyle = "#ffffff";
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }
    ectx.drawImage(srcCanvas, 0, 0);

    const outBlob = await new Promise<Blob>((resolve, reject) => {
      exportCanvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PSD raster export failed"))),
        mime,
        0.92
      );
    });

    const layerNames = (psd.children || []).map((l) => l.name || "Layer").slice(0, 8);
    results.push({
      filename: file.name,
      width: psd.width,
      height: psd.height,
      layerCount: (psd.children || []).length,
      layerNames,
      outBlob,
      outUrl: URL.createObjectURL(outBlob),
      outName: `${stripExtension(file.name)}.${format}`,
    });
  }

  return results;
}

/* ==========================================================================
   3. IMAGE TO VECTOR SVG TRACER
   ========================================================================== */
export type VectorPresetKey = "logo" | "detailed" | "lineart" | "poster" | "pixel";

const VECTOR_PRESETS: Record<VectorPresetKey, Record<string, number | boolean>> = {
  logo: { numberofcolors: 8, ltres: 1, qtres: 1, pathomit: 8, blurradius: 0, strokewidth: 0, roundcoords: 1, colorsampling: 2, colorquantcycles: 3 },
  detailed: { numberofcolors: 16, ltres: 0.5, qtres: 0.5, pathomit: 4, blurradius: 0, strokewidth: 0, roundcoords: 1, colorsampling: 2, colorquantcycles: 3 },
  lineart: { numberofcolors: 2, ltres: 0.8, qtres: 0.8, pathomit: 6, blurradius: 0, strokewidth: 0, roundcoords: 1, colorsampling: 2, colorquantcycles: 3 },
  poster: { numberofcolors: 12, ltres: 1.4, qtres: 1.4, pathomit: 10, blurradius: 1, strokewidth: 0, roundcoords: 1, colorsampling: 2, colorquantcycles: 3 },
  pixel: { numberofcolors: 16, ltres: 0.01, qtres: 0.01, pathomit: 0, blurradius: 0, strokewidth: 0, roundcoords: 0, rightangleenhance: true, colorsampling: 2, colorquantcycles: 3 },
};

function sanitizeTracedSvg(rawSvg: string, cw: number, ch: number): string {
  let svg = rawSvg.replace(/<path[^>]*\bopacity="0(?:\.0+)?"[^>]*\/?>/gi, "");
  svg = svg.replace(/<svg\b[^>]*>/i, (tag) => {
    let out = tag;
    if (!/\bxmlns=/.test(out)) out = out.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    if (!/\bviewBox=/i.test(out)) out = out.replace("<svg", `<svg viewBox="0 0 ${cw} ${ch}"`);
    if (!/\bwidth=/i.test(out)) out = out.replace("<svg", `<svg width="${cw}"`);
    if (!/\bheight=/i.test(out)) out = out.replace("<svg", `<svg height="${ch}"`);
    return out;
  });
  return svg;
}

export async function traceImageToSvg(
  file: File,
  preset: VectorPresetKey,
  colors: number
): Promise<{ svgString: string; pathCount: number; byteSize: number; filename: string }> {
  const ImageTracer = await getImageTracer();
  const { img, url, width, height } = await loadImageFromFile(file);

  try {
    const maxSide = 800;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const cw = Math.max(1, Math.round(width * scale));
    const ch = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, cw, ch);
    const imgData = ctx.getImageData(0, 0, cw, ch);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 90) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 0;
      } else if (data[i + 3] < 255) {
        data[i + 3] = 255;
      }
    }

    const opts = { ...VECTOR_PRESETS[preset], numberofcolors: colors, viewbox: true };
    const rawSvg = ImageTracer.imagedataToSVG(imgData, opts);
    const svgString = sanitizeTracedSvg(rawSvg, cw, ch);
    const pathCount = (svgString.match(/<path/g) || []).length;
    const byteSize = new Blob([svgString]).size;

    return {
      svgString,
      pathCount,
      byteSize,
      filename: `${stripExtension(file.name)}.svg`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ==========================================================================
   4. SVG TO HIGH-DPI PNG / JPG / WEBP
   ========================================================================== */
function normalizeSvgForRaster(svgText: string) {
  const parser = new DOMParser();
  let doc = parser.parseFromString(svgText, "image/svg+xml");
  let svgEl = doc.querySelector("svg");
  if (!svgEl || doc.querySelector("parsererror")) {
    doc = parser.parseFromString(svgText, "text/html");
    svgEl = doc.querySelector("svg");
  }
  if (!svgEl) throw new Error("No valid <svg> element found.");
  if (!svgEl.getAttribute("xmlns")) svgEl.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  let baseW = parseFloat(svgEl.getAttribute("width") || "");
  let baseH = parseFloat(svgEl.getAttribute("height") || "");
  if ((svgEl.getAttribute("width") || "").includes("%")) baseW = NaN;
  if ((svgEl.getAttribute("height") || "").includes("%")) baseH = NaN;

  const vb = svgEl.getAttribute("viewBox") || svgEl.getAttribute("viewbox");
  if (vb) {
    const parts = vb.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      if (!baseW || Number.isNaN(baseW)) baseW = parts[2];
      if (!baseH || Number.isNaN(baseH)) baseH = parts[3];
    }
  }
  if (!baseW || Number.isNaN(baseW)) baseW = 512;
  if (!baseH || Number.isNaN(baseH)) baseH = 512;

  svgEl.setAttribute("width", String(Math.round(baseW)));
  svgEl.setAttribute("height", String(Math.round(baseH)));
  if (!vb) svgEl.setAttribute("viewBox", `0 0 ${Math.round(baseW)} ${Math.round(baseH)}`);

  return {
    serialized: new XMLSerializer().serializeToString(svgEl),
    baseW: Math.round(baseW),
    baseH: Math.round(baseH),
  };
}

export async function svgTextToRaster(
  svgText: string,
  baseName: string,
  options: { scale: number; format: "png" | "jpg" | "webp"; bgMode: "transparent" | "solid"; bgColor: string }
): Promise<{ outBlob: Blob; outUrl: string; outName: string; outW: number; outH: number }> {
  const norm = normalizeSvgForRaster(svgText);
  const mime = options.format === "jpg" ? "image/jpeg" : options.format === "webp" ? "image/webp" : "image/png";
  const blob = new Blob([norm.serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = Math.max(1, Math.round(norm.baseW * options.scale));
      const h = Math.max(1, Math.round(norm.baseH * options.scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (mime === "image/jpeg" || options.bgMode === "solid") {
        ctx.fillStyle = options.bgColor || "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (outBlob) => {
          if (!outBlob) return reject(new Error("SVG rasterization failed"));
          resolve({
            outBlob,
            outUrl: URL.createObjectURL(outBlob),
            outName: `${stripExtension(baseName)}@${options.scale}x.${options.format}`,
            outW: w,
            outH: h,
          });
        },
        mime,
        0.94
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not render SVG: " + baseName));
    };
    img.src = url;
  });
}

/* ==========================================================================
   5. MULTI-SIZE BINARY .ICO GENERATOR
   ========================================================================== */
export interface IcoFramePreview {
  size: number;
  bytes: Uint8Array;
  dataUrl: string;
}

export async function buildMultiSizeIco(
  file: File,
  sizes: number[]
): Promise<{ icoBlob: Blob; frames: IcoFramePreview[]; filename: string }> {
  const { img, url } = await loadImageFromFile(file);
  try {
    const sorted = [...sizes].sort((a, b) => a - b);
    const frames: IcoFramePreview[] = [];

    for (const size of sorted) {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("ICO frame failed"))), "image/png");
      });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      frames.push({ size, bytes, dataUrl: canvas.toDataURL("image/png") });
    }

    const headerSize = 6 + frames.length * 16;
    const totalSize = headerSize + frames.reduce((acc, f) => acc + f.bytes.length, 0);
    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);
    const u8 = new Uint8Array(buffer);

    view.setUint16(0, 0, true);
    view.setUint16(2, 1, true);
    view.setUint16(4, frames.length, true);

    let offset = headerSize;
    frames.forEach((frame, idx) => {
      const entryOff = 6 + idx * 16;
      const dim = frame.size >= 256 ? 0 : frame.size;
      view.setUint8(entryOff + 0, dim);
      view.setUint8(entryOff + 1, dim);
      view.setUint8(entryOff + 2, 0);
      view.setUint8(entryOff + 3, 0);
      view.setUint16(entryOff + 4, 1, true);
      view.setUint16(entryOff + 6, 32, true);
      view.setUint32(entryOff + 8, frame.bytes.length, true);
      view.setUint32(entryOff + 12, offset, true);
      u8.set(frame.bytes, offset);
      offset += frame.bytes.length;
    });

    return {
      icoBlob: new Blob([buffer], { type: "image/x-icon" }),
      frames,
      filename: `${stripExtension(file.name)}.ico`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ==========================================================================
   6. HEIC / HEIF TO JPG / PNG / WEBP
   ========================================================================== */
export interface HeicConvertedItem {
  origName: string;
  outBlob: Blob;
  outUrl: string;
  outName: string;
}

export async function convertHeicFiles(
  files: File[],
  format: "jpg" | "png" | "webp",
  quality: number,
  onProgress?: (pct: number) => void
): Promise<HeicConvertedItem[]> {
  const heic2any = await getHeic2Any();
  const toType = format === "png" ? "image/png" : format === "webp" ? "image/webp" : "image/jpeg";
  const results: HeicConvertedItem[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const res = await heic2any({ blob: file, toType, quality });
    const outBlob = Array.isArray(res) ? res[0] : res;
    results.push({
      origName: file.name,
      outBlob,
      outUrl: URL.createObjectURL(outBlob),
      outName: `${stripExtension(file.name)}.${format}`,
    });
    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }

  return results;
}
