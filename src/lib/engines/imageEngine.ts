import { getJSZip, getPdfLib } from "./loader";
import { imageFileToEmbeddable, loadImageFromFile, stripExtension } from "./utils";

export type TargetRasterFormat = "webp" | "jpg" | "png" | "original";

const MIME_MAP = {
  webp: { mime: "image/webp", ext: "webp", lossy: true },
  jpg: { mime: "image/jpeg", ext: "jpg", lossy: true },
  png: { mime: "image/png", ext: "png", lossy: false },
} as const;

export interface ProcessedImageResult {
  id: string;
  origFile: File;
  origUrl: string;
  origW: number;
  origH: number;
  outBlob: Blob;
  outUrl: string;
  outName: string;
  outW: number;
  outH: number;
}

function resolveFormat(file: File, target: TargetRasterFormat): "webp" | "jpg" | "png" {
  if (target !== "original") return target;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export async function processSingleRasterImage(
  file: File,
  options: {
    format: TargetRasterFormat;
    quality: number; // 0.1 to 1.0
    width?: number;
    height?: number;
    bgColor?: string;
  }
): Promise<ProcessedImageResult> {
  const { img, url: origUrl, width: origW, height: origH } = await loadImageFromFile(file);
  const resolved = resolveFormat(file, options.format);
  const cfg = MIME_MAP[resolved];

  let targetW = origW;
  let targetH = origH;

  if (options.width && options.height) {
    targetW = options.width;
    targetH = options.height;
  } else if (options.width) {
    targetW = options.width;
    targetH = Math.max(1, Math.round((options.width / origW) * origH));
  } else if (options.height) {
    targetH = options.height;
    targetW = Math.max(1, Math.round((options.height / origH) * origW));
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, targetW);
  canvas.height = Math.max(1, targetH);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    URL.revokeObjectURL(origUrl);
    throw new Error("Canvas 2D context unavailable");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (cfg.mime === "image/jpeg") {
    ctx.fillStyle = options.bgColor || "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const outBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed"))),
      cfg.mime,
      cfg.lossy ? options.quality : undefined
    );
  });

  return {
    id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    origFile: file,
    origUrl,
    origW,
    origH,
    outBlob,
    outUrl: URL.createObjectURL(outBlob),
    outName: `${stripExtension(file.name)}.${cfg.ext}`,
    outW: canvas.width,
    outH: canvas.height,
  };
}

export async function bundleFilesToZip(
  items: { filename: string; blob: Blob }[]
): Promise<Blob> {
  const JSZip = await getJSZip();
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of items) {
    let name = item.filename;
    const count = usedNames.get(name) || 0;
    if (count > 0) {
      const dot = name.lastIndexOf(".");
      name =
        dot > 0
          ? `${name.slice(0, dot)}-${count + 1}${name.slice(dot)}`
          : `${name}-${count + 1}`;
    }
    usedNames.set(item.filename, count + 1);
    zip.file(name, item.blob);
  }

  return await zip.generateAsync({ type: "blob" });
}

export async function imagesOrMixedToPdf(
  files: File[],
  options: {
    pageSize: "a4" | "letter" | "fit";
    orientation: "portrait" | "landscape";
    margin: number;
  },
  onProgress?: (pct: number) => void
): Promise<Uint8Array> {
  const { PDFDocument } = await getPdfLib();
  const pdfDoc = await PDFDocument.create();

  const SIZES = {
    a4: [595.28, 841.89] as const,
    letter: [612, 792] as const,
  };

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const pages = await pdfDoc.copyPages(src, src.getPageIndices());
      pages.forEach((p) => pdfDoc.addPage(p));
    } else {
      const emb = await imageFileToEmbeddable(file);
      const pdfImg = emb.isJpeg
        ? await pdfDoc.embedJpg(emb.bytes)
        : await pdfDoc.embedPng(emb.bytes);

      let pageW: number;
      let pageH: number;
      if (options.pageSize === "fit") {
        pageW = emb.width + options.margin * 2;
        pageH = emb.height + options.margin * 2;
      } else {
        const base = SIZES[options.pageSize];
        pageW = options.orientation === "landscape" ? base[1] : base[0];
        pageH = options.orientation === "landscape" ? base[0] : base[1];
      }

      const page = pdfDoc.addPage([pageW, pageH]);
      const availW = Math.max(10, pageW - options.margin * 2);
      const availH = Math.max(10, pageH - options.margin * 2);
      const scale = Math.min(availW / emb.width, availH / emb.height);
      const drawW = emb.width * scale;
      const drawH = emb.height * scale;

      page.drawImage(pdfImg, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }

    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }

  return await pdfDoc.save();
}
