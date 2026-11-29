import QRCode from "qrcode";
import jsQR from "jsqr";
import { getPdfJs, getPdfLib } from "./loader";
import { loadImageFromFile } from "./utils";

export type QrContentType = "url" | "text" | "wifi" | "vcard" | "email" | "sms";

export interface QrPayloadFields {
  url?: string;
  text?: string;
  wifiSsid?: string;
  wifiPassword?: string;
  wifiEncryption?: "WPA" | "WEP" | "nopass";
  wifiHidden?: boolean;
  vcardName?: string;
  vcardPhone?: string;
  vcardEmail?: string;
  vcardOrg?: string;
  vcardUrl?: string;
  emailTo?: string;
  emailSubject?: string;
  emailBody?: string;
  smsPhone?: string;
  smsBody?: string;
}

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, "\\$1");
}

export function buildQrPayload(type: QrContentType, fields: QrPayloadFields): string {
  switch (type) {
    case "url": {
      const raw = (fields.url || "").trim();
      if (!raw) return "";
      if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw)) return raw;
      return `https://${raw}`;
    }
    case "text":
      return fields.text || "";
    case "wifi": {
      const ssid = escapeWifiField((fields.wifiSsid || "").trim());
      if (!ssid) return "";
      const enc = fields.wifiEncryption || "WPA";
      const pass = enc === "nopass" ? "" : escapeWifiField(fields.wifiPassword || "");
      const hidden = fields.wifiHidden ? "true" : "false";
      return `WIFI:T:${enc};S:${ssid};P:${pass};H:${hidden};;`;
    }
    case "vcard": {
      const name = (fields.vcardName || "").trim();
      const phone = (fields.vcardPhone || "").trim();
      const email = (fields.vcardEmail || "").trim();
      const org = (fields.vcardOrg || "").trim();
      const url = (fields.vcardUrl || "").trim();
      if (!name && !phone && !email) return "";
      const lines = ["BEGIN:VCARD", "VERSION:3.0"];
      if (name) lines.push(`FN:${name}`, `N:${name};;;;`);
      if (org) lines.push(`ORG:${org}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (url) lines.push(`URL:${url}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    case "email": {
      const to = (fields.emailTo || "").trim();
      if (!to) return "";
      const params = new URLSearchParams();
      if (fields.emailSubject) params.set("subject", fields.emailSubject);
      if (fields.emailBody) params.set("body", fields.emailBody);
      const q = params.toString();
      return `mailto:${to}${q ? `?${q}` : ""}`;
    }
    case "sms": {
      const phone = (fields.smsPhone || "").trim();
      if (!phone) return "";
      return fields.smsBody ? `SMSTO:${phone}:${fields.smsBody}` : `SMSTO:${phone}`;
    }
  }
}

export interface QrGenerateOptions {
  fgColor: string;
  bgColor: string;
  errorCorrectionLevel: "L" | "M" | "Q" | "H";
  size: number;
  logoFile?: File | null;
}

export interface QrGeneratedOutput {
  svgString: string;
  pngBlob: Blob;
  pngDataUrl: string;
  pdfBytes: Uint8Array;
}

export async function generateQrOutputs(
  payload: string,
  options: QrGenerateOptions
): Promise<QrGeneratedOutput> {
  const { fgColor, bgColor, errorCorrectionLevel, size, logoFile } = options;

  const svgString = await QRCode.toString(payload, {
    type: "svg",
    width: size,
    margin: 2,
    errorCorrectionLevel,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  await QRCode.toCanvas(canvas, payload, {
    width: size,
    margin: 2,
    errorCorrectionLevel,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  if (logoFile) {
    const loaded = await loadImageFromFile(logoFile);
    try {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const logoBox = Math.round(size * 0.22);
        const pad = Math.round(logoBox * 0.14);
        const x = Math.round((size - logoBox) / 2);
        const y = Math.round((size - logoBox) / 2);
        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.roundRect(x - pad, y - pad, logoBox + pad * 2, logoBox + pad * 2, 12);
        ctx.fill();
        ctx.drawImage(loaded.img, x, y, logoBox, logoBox);
      }
    } finally {
      URL.revokeObjectURL(loaded.url);
    }
  }

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not render QR PNG"))),
      "image/png"
    );
  });
  const pngDataUrl = canvas.toDataURL("image/png");

  // Print-ready PDF with centered QR code
  const { PDFDocument } = await getPdfLib();
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
  const embedded = await pdfDoc.embedPng(pngBytes);
  const drawSize = 320;
  page.drawImage(embedded, {
    x: (595.28 - drawSize) / 2,
    y: (841.89 - drawSize) / 2,
    width: drawSize,
    height: drawSize,
  });
  const pdfBytes = await pdfDoc.save();

  return { svgString, pngBlob, pngDataUrl, pdfBytes };
}

export function decodeQrFromImageData(imageData: ImageData): string | null {
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "attemptBoth",
  });
  return code?.data || null;
}

export async function scanQrFromImageFile(file: File): Promise<string | null> {
  const { img, url, width, height } = await loadImageFromFile(file);
  try {
    // Downscale huge photos for fast jsQR decoding while keeping crisp modules
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const cw = Math.max(1, Math.round(width * scale));
    const ch = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, 0, 0, cw, ch);
    const data = ctx.getImageData(0, 0, cw, ch);
    return decodeQrFromImageData(data);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface PdfQrMatch {
  pageNum: number;
  data: string;
}

export async function scanQrFromPdfBytes(
  bytes: ArrayBuffer,
  onProgress?: (pct: number) => void
): Promise<PdfQrMatch[]> {
  const pdfjsLib = await getPdfJs();
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const matches: PdfQrMatch[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = decodeQrFromImageData(imageData);
      if (decoded) {
        matches.push({ pageNum: p, data: decoded });
      }
    }
    onProgress?.(Math.round((p / pdf.numPages) * 100));
  }

  return matches;
}
