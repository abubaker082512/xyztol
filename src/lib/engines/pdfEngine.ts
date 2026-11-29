import { getJSZip, getPdfJs, getPdfLib } from "./loader";
import { hexToRgbNormalized, stripExtension } from "./utils";

export interface PdfThumbnail {
  pageNum: number;
  dataUrl: string;
  width: number;
  height: number;
}

export async function getPdfPageCount(bytes: ArrayBuffer): Promise<number> {
  const { PDFDocument } = await getPdfLib();
  const doc = await PDFDocument.load(bytes.slice(0), { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function renderPdfThumbnails(
  bytes: ArrayBuffer,
  scale = 0.45,
  onPage?: (thumb: PdfThumbnail, total: number) => void
): Promise<PdfThumbnail[]> {
  const pdfjsLib = await getPdfJs();
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const thumbs: PdfThumbnail[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
    }
    const thumb: PdfThumbnail = {
      pageNum: p,
      dataUrl: canvas.toDataURL("image/jpeg", 0.78),
      width: canvas.width,
      height: canvas.height,
    };
    thumbs.push(thumb);
    onPage?.(thumb, pdf.numPages);
  }

  return thumbs;
}

export async function mergePdfs(
  pdfBuffers: ArrayBuffer[],
  onProgress?: (pct: number) => void
): Promise<Uint8Array> {
  const { PDFDocument } = await getPdfLib();
  const merged = await PDFDocument.create();

  for (let i = 0; i < pdfBuffers.length; i++) {
    const src = await PDFDocument.load(pdfBuffers[i].slice(0));
    const pages = await merged.copyPages(src, src.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
    onProgress?.(Math.round(((i + 1) / pdfBuffers.length) * 100));
  }

  return await merged.save();
}

export async function splitPdfExtract(
  bytes: ArrayBuffer,
  selectedPages1Based: number[]
): Promise<Uint8Array> {
  const { PDFDocument } = await getPdfLib();
  const src = await PDFDocument.load(bytes.slice(0));
  const out = await PDFDocument.create();
  const indices = selectedPages1Based
    .map((n) => n - 1)
    .filter((i) => i >= 0 && i < src.getPageCount());
  const pages = await out.copyPages(src, indices);
  pages.forEach((p) => out.addPage(p));
  return await out.save();
}

export async function splitPdfBurstZip(
  bytes: ArrayBuffer,
  baseName: string,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const { PDFDocument } = await getPdfLib();
  const JSZip = await getJSZip();
  const src = await PDFDocument.load(bytes.slice(0));
  const zip = new JSZip();
  const total = src.getPageCount();

  for (let i = 0; i < total; i++) {
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [i]);
    single.addPage(copied);
    const outBytes = await single.save();
    zip.file(`${stripExtension(baseName)}-page-${i + 1}.pdf`, outBytes);
    onProgress?.(Math.round(((i + 1) / total) * 100));
  }

  return await zip.generateAsync({ type: "blob" });
}

export interface PageOp {
  sourcePage1Based: number;
  extraRotationDeg: number;
}

export async function organizeAndRotatePdf(
  bytes: ArrayBuffer,
  pageOps: PageOp[]
): Promise<Uint8Array> {
  const { PDFDocument, degrees } = await getPdfLib();
  const src = await PDFDocument.load(bytes.slice(0));
  const out = await PDFDocument.create();

  const indices = pageOps.map((op) => op.sourcePage1Based - 1);
  const copied = await out.copyPages(src, indices);

  copied.forEach((page, i) => {
    const currentAngle = page.getRotation().angle;
    const nextAngle = (currentAngle + pageOps[i].extraRotationDeg) % 360;
    page.setRotation(degrees(nextAngle));
    out.addPage(page);
  });

  return await out.save();
}

export type CompressionPreset = "screen" | "ebook" | "print";

export async function compressPdf(
  bytes: ArrayBuffer,
  preset: CompressionPreset,
  jpegQuality = 0.72,
  onProgress?: (pct: number) => void
): Promise<{ outBytes: Uint8Array; origSize: number; outSize: number }> {
  const pdfjsLib = await getPdfJs();
  const { PDFDocument } = await getPdfLib();

  const scaleMap: Record<CompressionPreset, number> = {
    screen: 1.0, // ~72 DPI
    ebook: 1.65, // ~120-150 DPI
    print: 2.3, // ~165-220 DPI
  };

  const renderScale = scaleMap[preset];
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const outDoc = await PDFDocument.create();

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const baseViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale: renderScale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(renderViewport.width));
    canvas.height = Math.max(1, Math.round(renderViewport.height));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Canvas compression failed"))),
        "image/jpeg",
        jpegQuality
      );
    });
    const jpgBytes = new Uint8Array(await blob.arrayBuffer());
    const embedded = await outDoc.embedJpg(jpgBytes);
    const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
    outPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: baseViewport.width,
      height: baseViewport.height,
    });

    onProgress?.(Math.round((p / pdf.numPages) * 100));
  }

  const outBytes = await outDoc.save({ useObjectStreams: true });
  return {
    outBytes,
    origSize: bytes.byteLength,
    outSize: outBytes.byteLength,
  };
}

export interface WatermarkOptions {
  text: string;
  colorHex: string;
  opacity: number;
  fontSize: number;
  rotationDeg: number;
  layout: "center" | "tiled";
}

export async function watermarkPdf(
  bytes: ArrayBuffer,
  options: WatermarkOptions
): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await getPdfLib();
  const doc = await PDFDocument.load(bytes.slice(0));
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const { r, g, b } = hexToRgbNormalized(options.colorHex);
  const color = rgb(r, g, b);
  const text = options.text.trim() || "CONFIDENTIAL";

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, options.fontSize);

    if (options.layout === "center") {
      page.drawText(text, {
        x: Math.max(20, (width - textWidth * Math.cos((options.rotationDeg * Math.PI) / 180)) / 2),
        y: height / 2,
        size: options.fontSize,
        font,
        color,
        opacity: options.opacity,
        rotate: degrees(options.rotationDeg),
      });
    } else {
      const stepX = Math.max(180, textWidth + 90);
      const stepY = Math.max(140, options.fontSize * 3.5);
      for (let y = 40; y < height; y += stepY) {
        for (let x = 20; x < width; x += stepX) {
          page.drawText(text, {
            x,
            y,
            size: Math.max(16, Math.round(options.fontSize * 0.65)),
            font,
            color,
            opacity: options.opacity,
            rotate: degrees(options.rotationDeg),
          });
        }
      }
    }
  }

  return await doc.save();
}

export type PageNumberPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right";

export type PageNumberFormat = "number" | "page-n" | "n-slash-total" | "page-n-of-total";

export interface PageNumbersOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  skipFirstPage: boolean;
  fontSize: number;
  margin: number;
}

export async function addPageNumbersToPdf(
  bytes: ArrayBuffer,
  options: PageNumbersOptions
): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  const doc = await PDFDocument.load(bytes.slice(0));
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;

  pages.forEach((page, idx) => {
    const pageNum = idx + 1;
    if (options.skipFirstPage && pageNum === 1) return;

    let label = `${pageNum}`;
    if (options.format === "page-n") label = `Page ${pageNum}`;
    else if (options.format === "n-slash-total") label = `${pageNum} / ${total}`;
    else if (options.format === "page-n-of-total") label = `Page ${pageNum} of ${total}`;

    const { width, height } = page.getSize();
    const labelW = font.widthOfTextAtSize(label, options.fontSize);

    let x = (width - labelW) / 2;
    if (options.position.endsWith("right")) x = width - labelW - options.margin;
    else if (options.position.endsWith("left")) x = options.margin;

    const y = options.position.startsWith("top")
      ? height - options.margin - options.fontSize
      : options.margin;

    page.drawText(label, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(0.2, 0.25, 0.33),
    });
  });

  return await doc.save();
}

export interface RenderedPdfPageImage {
  pageNum: number;
  blob: Blob;
  url: string;
  filename: string;
  width: number;
  height: number;
}

export async function pdfToImages(
  bytes: ArrayBuffer,
  baseName: string,
  format: "jpg" | "png",
  scale = 2,
  onProgress?: (pct: number) => void
): Promise<RenderedPdfPageImage[]> {
  const pdfjsLib = await getPdfJs();
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const mime = format === "png" ? "image/png" : "image/jpeg";
  const ext = format === "png" ? "png" : "jpg";
  const cleanName = stripExtension(baseName);
  const results: RenderedPdfPageImage[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Page render failed"))),
        mime,
        0.92
      );
    });
    results.push({
      pageNum: p,
      blob,
      url: URL.createObjectURL(blob),
      filename: `${cleanName}-page-${p}.${ext}`,
      width: canvas.width,
      height: canvas.height,
    });
    onProgress?.(Math.round((p / pdf.numPages) * 100));
  }

  return results;
}

export async function extractPdfText(
  bytes: ArrayBuffer,
  onProgress?: (pct: number) => void
): Promise<{
  pages: { pageNum: number; text: string }[];
  fullText: string;
  wordCount: number;
  charCount: number;
}> {
  const pdfjsLib = await getPdfJs();
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const pages: { pageNum: number; text: string }[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    const pageText = strings.join(" ").replace(/\s+/g, " ").trim();
    pages.push({ pageNum: p, text: pageText });
    onProgress?.(Math.round((p / pdf.numPages) * 100));
  }

  const fullText = pages
    .map((p) => `--- Page ${p.pageNum} ---\n${p.text}`)
    .join("\n\n");
  const cleanWords = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

  return {
    pages,
    fullText,
    wordCount: cleanWords,
    charCount: fullText.length,
  };
}
