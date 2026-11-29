export const SITE_CONFIG = {
  name: "FreeTechTools.online",
  shortName: "FreeTechTools",
  domain: "freetechtools.online",
  url: "https://freetechtools.online",
  tagline: "Drop Any File. Detect Instantly. Convert Privately.",
  description:
    "25 free, 100% browser-based PDF, Image, QR Code, Vector SVG, Photoshop PSD, and HEIC tools. Drop any file for instant smart detection—zero server uploads, zero watermarks.",
  contactEmail: "support@freetechtools.online",
  creator: {
    name: "ABT IT Innovations",
    url: "https://abtit.online/",
    label: "Built by ABT IT Innovations",
  },
  adsense: {
    publisherId: process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || "",
    enabled: Boolean(process.env.NEXT_PUBLIC_ADSENSE_PUB_ID),
  },
} as const;

export type ToolCategoryId = "pdf" | "image" | "design" | "qr";

export interface CategoryMeta {
  id: ToolCategoryId;
  slug: string;
  label: string;
  shortLabel: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const TOOL_CATEGORIES: CategoryMeta[] = [
  {
    id: "pdf",
    slug: "pdf-tools",
    label: "PDF Tools",
    shortLabel: "PDF",
    description:
      "Merge, split, compress, rotate, organize, watermark, paginate, extract text, and convert PDFs directly in your browser.",
    seoTitle: "Free Online PDF Tools — Merge, Split, Compress & Convert Privately | FreeTechTools.online",
    seoDescription:
      "10 free browser-based PDF utilities: merge PDFs, split pages, compress file size, rotate, add page numbers, watermark, and convert PDF to JPG or PNG with zero uploads.",
  },
  {
    id: "image",
    slug: "image-tools",
    label: "Image Tools",
    shortLabel: "Images",
    description:
      "Compress, resize, and convert PNG, JPG, WebP, and photo batches into PDFs with live before-and-after previews.",
    seoTitle: "Free Online Image Converter, Compressor & Resizer | FreeTechTools.online",
    seoDescription:
      "Convert PNG to WebP, WebP to PNG, JPG to PNG, compress photos with before/after preview, resize dimensions, and combine images into PDF locally.",
  },
  {
    id: "design",
    slug: "design-tools",
    label: "Design & Pro Formats",
    shortLabel: "Design & Vector",
    description:
      "Convert iPhone HEIC photos, Photoshop PSD layers, scalable Vector SVGs, and multi-size website Favicons (ICO).",
    seoTitle: "Free PSD, Vector SVG, ICO & HEIC Converter Tools | FreeTechTools.online",
    seoDescription:
      "Convert JPG to layered PSD, export PSD to PNG, trace images into Vector SVG, rasterize SVG at high DPI, generate multi-size ICO favicons, and convert HEIC to JPG.",
  },
  {
    id: "qr",
    slug: "qr-tools",
    label: "QR Code Studio & Scanner",
    shortLabel: "QR Suite",
    description:
      "Create custom SVG/PNG/PDF QR codes for URLs, WiFi, and vCards, or scan QR codes from camera, images, and PDF pages.",
    seoTitle: "Free QR Code Generator & Camera/Image/PDF QR Scanner | FreeTechTools.online",
    seoDescription:
      "Generate custom QR codes for links, WiFi, and vCards or scan QR codes instantly from webcam, uploaded photos, and multi-page PDF documents.",
  },
];
