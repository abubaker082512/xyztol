export type DetectedKind =
  | "pdf"
  | "png"
  | "jpg"
  | "webp"
  | "heic"
  | "svg"
  | "psd"
  | "ico"
  | "gif"
  | "bmp"
  | "unknown";

export type BatchKind =
  | "empty"
  | "single-pdf"
  | "multi-pdf"
  | "single-raster"
  | "multi-raster"
  | "heic"
  | "psd"
  | "svg"
  | "mixed-to-pdf"
  | "unsupported";

export interface DetectedFileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  mime: string;
  kind: DetectedKind;
  detectedBy: "magic-bytes" | "text-sniff" | "mime-fallback";
}

export interface BatchAnalysis {
  batchKind: BatchKind;
  summaryLabel: string;
  primaryToolId: string | null;
  suggestedToolIds: string[];
}

function matchesBytes(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[offset + i] !== signature[i]) return false;
  }
  return true;
}

function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  if (bytes.length < offset + length) return "";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

/**
 * Inspects binary magic headers first (independent of file extension),
 * then falls back to SVG text sniffing and MIME/extension hints.
 */
export function detectKindFromBytes(
  headerBytes: Uint8Array,
  mimeType = "",
  fileName = "",
  textHead = ""
): { kind: DetectedKind; detectedBy: "magic-bytes" | "text-sniff" | "mime-fallback" } {
  // PDF: %PDF-
  if (matchesBytes(headerBytes, [0x25, 0x50, 0x44, 0x46])) {
    return { kind: "pdf", detectedBy: "magic-bytes" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesBytes(headerBytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { kind: "png", detectedBy: "magic-bytes" };
  }

  // JPEG: FF D8 FF
  if (matchesBytes(headerBytes, [0xff, 0xd8, 0xff])) {
    return { kind: "jpg", detectedBy: "magic-bytes" };
  }

  // WebP: RIFF....WEBP
  if (
    asciiAt(headerBytes, 0, 4) === "RIFF" &&
    asciiAt(headerBytes, 8, 4) === "WEBP"
  ) {
    return { kind: "webp", detectedBy: "magic-bytes" };
  }

  // Photoshop PSD / PSB: 8BPS
  if (asciiAt(headerBytes, 0, 4) === "8BPS") {
    return { kind: "psd", detectedBy: "magic-bytes" };
  }

  // GIF: GIF87a / GIF89a
  if (asciiAt(headerBytes, 0, 4) === "GIF8") {
    return { kind: "gif", detectedBy: "magic-bytes" };
  }

  // BMP: BM
  if (matchesBytes(headerBytes, [0x42, 0x4d])) {
    return { kind: "bmp", detectedBy: "magic-bytes" };
  }

  // ICO: 00 00 01 00
  if (matchesBytes(headerBytes, [0x00, 0x00, 0x01, 0x00])) {
    return { kind: "ico", detectedBy: "magic-bytes" };
  }

  // HEIC / HEIF ISO BMFF: ....ftypheic / heix / mif1 / hevc / msf1
  if (asciiAt(headerBytes, 4, 4) === "ftyp") {
    const brand = asciiAt(headerBytes, 8, 4).toLowerCase();
    if (["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) {
      return { kind: "heic", detectedBy: "magic-bytes" };
    }
  }

  // SVG XML sniff
  const trimmed = textHead.trimStart().toLowerCase();
  if (
    trimmed.startsWith("<svg") ||
    (trimmed.startsWith("<?xml") && trimmed.includes("<svg"))
  ) {
    return { kind: "svg", detectedBy: "text-sniff" };
  }

  // Fallback to MIME / extension
  const mime = mimeType.toLowerCase();
  const ext = fileName.toLowerCase().split(".").pop() || "";

  if (mime === "application/pdf" || ext === "pdf") return { kind: "pdf", detectedBy: "mime-fallback" };
  if (mime === "image/png" || ext === "png") return { kind: "png", detectedBy: "mime-fallback" };
  if (mime === "image/jpeg" || ext === "jpg" || ext === "jpeg") return { kind: "jpg", detectedBy: "mime-fallback" };
  if (mime === "image/webp" || ext === "webp") return { kind: "webp", detectedBy: "mime-fallback" };
  if (mime === "image/svg+xml" || ext === "svg") return { kind: "svg", detectedBy: "mime-fallback" };
  if (mime === "image/heic" || mime === "image/heif" || ext === "heic" || ext === "heif") {
    return { kind: "heic", detectedBy: "mime-fallback" };
  }
  if (ext === "psd") return { kind: "psd", detectedBy: "mime-fallback" };
  if (mime === "image/x-icon" || mime === "image/vnd.microsoft.icon" || ext === "ico") {
    return { kind: "ico", detectedBy: "mime-fallback" };
  }

  return { kind: "unknown", detectedBy: "mime-fallback" };
}

export async function inspectFile(file: File): Promise<DetectedFileInfo> {
  const headSlice = file.slice(0, 512);
  const buffer = await headSlice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let textHead = "";
  try {
    textHead = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    textHead = "";
  }

  const { kind, detectedBy } = detectKindFromBytes(bytes, file.type, file.name, textHead);
  return {
    id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    file,
    name: file.name,
    size: file.size,
    mime: file.type,
    kind,
    detectedBy,
  };
}

const RASTER_KINDS = new Set<DetectedKind>(["png", "jpg", "webp", "gif", "bmp", "ico"]);

export function analyzeBatch(
  files: Pick<DetectedFileInfo, "kind">[],
  preferredToolId?: string | null
): BatchAnalysis {
  if (files.length === 0) {
    return {
      batchKind: "empty",
      summaryLabel: "No files loaded",
      primaryToolId: preferredToolId || null,
      suggestedToolIds: [],
    };
  }

  const allPdf = files.every((f) => f.kind === "pdf");
  const allRaster = files.every((f) => RASTER_KINDS.has(f.kind));
  const allHeic = files.every((f) => f.kind === "heic");
  const allPsd = files.every((f) => f.kind === "psd");
  const allSvg = files.every((f) => f.kind === "svg");
  const hasAnyUnknown = files.some((f) => f.kind === "unknown");

  if (hasAnyUnknown) {
    return {
      batchKind: "unsupported",
      summaryLabel: "Unsupported file type detected",
      primaryToolId: null,
      suggestedToolIds: [],
    };
  }

  const pickPrimary = (suggestions: string[]): string | null => {
    if (preferredToolId && suggestions.includes(preferredToolId)) {
      return preferredToolId;
    }
    return suggestions[0] ?? null;
  };

  if (allPdf) {
    if (files.length === 1) {
      const suggestions = [
        "compress-pdf",
        "split-pdf",
        "organize-pdf",
        "rotate-pdf",
        "pdf-to-jpg",
        "pdf-to-png",
        "watermark-pdf",
        "add-page-numbers",
        "extract-pdf-text",
        "qr-code-scanner",
        "merge-pdf",
      ];
      return {
        batchKind: "single-pdf",
        summaryLabel: "PDF Document Detected",
        primaryToolId: pickPrimary(suggestions),
        suggestedToolIds: suggestions,
      };
    }

    const suggestions = ["merge-pdf", "pdf-to-jpg", "compress-pdf", "extract-pdf-text"];
    return {
      batchKind: "multi-pdf",
      summaryLabel: `${files.length} PDF Documents Detected`,
      primaryToolId: pickPrimary(suggestions),
      suggestedToolIds: suggestions,
    };
  }

  if (allHeic) {
    const suggestions = ["heic-to-jpg", "images-to-pdf"];
    return {
      batchKind: "heic",
      summaryLabel: `iPhone HEIC Photo${files.length > 1 ? "s" : ""} Detected`,
      primaryToolId: pickPrimary(suggestions),
      suggestedToolIds: suggestions,
    };
  }

  if (allPsd) {
    const suggestions = ["psd-to-png"];
    return {
      batchKind: "psd",
      summaryLabel: `Photoshop PSD File${files.length > 1 ? "s" : ""} Detected`,
      primaryToolId: pickPrimary(suggestions),
      suggestedToolIds: suggestions,
    };
  }

  if (allSvg) {
    const suggestions = ["svg-to-png", "image-to-ico"];
    return {
      batchKind: "svg",
      summaryLabel: `Vector SVG Graphic${files.length > 1 ? "s" : ""} Detected`,
      primaryToolId: pickPrimary(suggestions),
      suggestedToolIds: suggestions,
    };
  }

  if (allRaster) {
    const firstKind = files[0].kind;
    let smartOrder: string[];
    if (files.length > 1) {
      smartOrder = [
        "images-to-pdf",
        "image-compressor",
        "png-to-webp",
        "webp-to-png",
        "jpg-to-png",
        "png-to-jpg",
        "image-resizer",
        "jpg-to-psd",
        "qr-code-scanner",
      ];
    } else if (firstKind === "png") {
      smartOrder = [
        "png-to-webp",
        "image-compressor",
        "png-to-jpg",
        "image-resizer",
        "image-to-ico",
        "image-to-svg",
        "jpg-to-psd",
        "images-to-pdf",
        "qr-code-scanner",
      ];
    } else if (firstKind === "webp") {
      smartOrder = [
        "webp-to-png",
        "image-compressor",
        "png-to-jpg",
        "image-resizer",
        "image-to-ico",
        "images-to-pdf",
        "qr-code-scanner",
      ];
    } else {
      smartOrder = [
        "image-compressor",
        "jpg-to-png",
        "png-to-webp",
        "image-resizer",
        "jpg-to-psd",
        "image-to-svg",
        "image-to-ico",
        "images-to-pdf",
        "qr-code-scanner",
      ];
    }

    return {
      batchKind: files.length === 1 ? "single-raster" : "multi-raster",
      summaryLabel:
        files.length === 1
          ? `${firstKind.toUpperCase()} Image Detected`
          : `${files.length} Images Detected`,
      primaryToolId: pickPrimary(smartOrder),
      suggestedToolIds: smartOrder,
    };
  }

  // Mixed images + PDFs or mixed image formats -> combine into PDF or convert
  const suggestions = ["images-to-pdf"];
  return {
    batchKind: "mixed-to-pdf",
    summaryLabel: "Mixed Batch Detected",
    primaryToolId: pickPrimary(suggestions),
    suggestedToolIds: suggestions,
  };
}
