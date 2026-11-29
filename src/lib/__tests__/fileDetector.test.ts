import { describe, expect, it } from "vitest";
import { analyzeBatch, detectKindFromBytes } from "@/lib/detect/fileDetector";

describe("detectKindFromBytes", () => {
  it("detects PDF magic bytes even if extension is wrong", () => {
    const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const res = detectKindFromBytes(bytes, "image/jpeg", "fake.jpg");
    expect(res.kind).toBe("pdf");
    expect(res.detectedBy).toBe("magic-bytes");
  });

  it("detects PNG magic bytes", () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const res = detectKindFromBytes(bytes, "", "photo.bin");
    expect(res.kind).toBe("png");
    expect(res.detectedBy).toBe("magic-bytes");
  });

  it("detects JPEG magic bytes", () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    expect(detectKindFromBytes(bytes).kind).toBe("jpg");
  });

  it("detects WebP RIFF/WEBP magic bytes", () => {
    const enc = new TextEncoder();
    const bytes = new Uint8Array(12);
    bytes.set(enc.encode("RIFF"), 0);
    bytes.set(enc.encode("WEBP"), 8);
    expect(detectKindFromBytes(bytes).kind).toBe("webp");
  });

  it("detects Photoshop 8BPS magic bytes", () => {
    const bytes = new TextEncoder().encode("8BPS\x00\x01");
    expect(detectKindFromBytes(bytes).kind).toBe("psd");
  });

  it("detects HEIC ftyp brand", () => {
    const enc = new TextEncoder();
    const bytes = new Uint8Array(16);
    bytes.set(enc.encode("ftypheic"), 4);
    expect(detectKindFromBytes(bytes).kind).toBe("heic");
  });

  it("detects SVG via XML/text sniff", () => {
    const svgText = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>';
    const bytes = new TextEncoder().encode(svgText);
    const res = detectKindFromBytes(bytes, "", "icon.txt", svgText);
    expect(res.kind).toBe("svg");
    expect(res.detectedBy).toBe("text-sniff");
  });
});

describe("analyzeBatch", () => {
  it("recommends split/compress/organize for single PDF", () => {
    const res = analyzeBatch([{ kind: "pdf" }]);
    expect(res.batchKind).toBe("single-pdf");
    expect(res.suggestedToolIds).toContain("split-pdf");
    expect(res.suggestedToolIds).toContain("compress-pdf");
    expect(res.suggestedToolIds).toContain("qr-code-scanner");
  });

  it("prioritizes merge-pdf when multiple PDFs are dropped", () => {
    const res = analyzeBatch([{ kind: "pdf" }, { kind: "pdf" }]);
    expect(res.batchKind).toBe("multi-pdf");
    expect(res.primaryToolId).toBe("merge-pdf");
  });

  it("prioritizes images-to-pdf when multiple raster images are dropped", () => {
    const res = analyzeBatch([{ kind: "png" }, { kind: "jpg" }]);
    expect(res.batchKind).toBe("multi-raster");
    expect(res.primaryToolId).toBe("images-to-pdf");
  });

  it("respects preferredToolId if compatible with dropped file", () => {
    const res = analyzeBatch([{ kind: "png" }], "image-to-ico");
    expect(res.primaryToolId).toBe("image-to-ico");
  });

  it("offers images-to-pdf for mixed PDF + image batches", () => {
    const res = analyzeBatch([{ kind: "pdf" }, { kind: "jpg" }]);
    expect(res.batchKind).toBe("mixed-to-pdf");
    expect(res.primaryToolId).toBe("images-to-pdf");
  });
});
