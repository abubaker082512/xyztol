# FreeTechTools.online

A fast, privacy-first, SEO-engineered file conversion & QR utility platform powered by a **Unified 3-Mode Smart Workspace** running **100% client-side** in the browser.

Built by [ABT IT Innovations](https://abtit.online/).

## Key Features

- **Unified 3-Mode Smart Workspace**:
  1. **Magic-Byte File Auto-Detection**: Drop or paste (`Ctrl+V`) any PDF, PNG, JPG, WebP, HEIC, SVG, or PSD—the binary header detector identifies the exact format, scans raster images automatically for embedded QR codes, and surfaces only valid actions.
  2. **Instant QR Code Studio**: Generate permanent static QR codes for URLs, Text, WiFi, vCard, Email, and SMS with custom colors, error correction (`L/M/Q/H`), center logos, and PNG/SVG/A4 PDF export.
  3. **Live Camera & File QR Scanner**: Scan QR codes via webcam, screenshot paste, image upload, or multi-page PDF inspection.
- **25 Browser-Native Tools**:
  - **PDF (10)**: Merge PDF, Split PDF, Compress PDF, Rotate PDF, Organize PDF, Watermark PDF, Add Page Numbers, PDF to JPG, PDF to PNG, Extract PDF Text.
  - **Images (7)**: Image Compressor (with Before/After slider), Image Resizer, PNG to WebP, WebP to PNG, JPG to PNG, PNG to JPG, Images to PDF.
  - **Design & Pro (6)**: HEIC to JPG/PNG/WebP, JPG to Multi-Layer PSD, PSD to PNG/JPG/WebP, Image to Vector SVG Tracer, SVG to High-DPI PNG, Multi-Size Binary ICO Favicon Kit.
  - **QR Suite (2)**: Custom QR Code Generator, QR Code Scanner.
- **SEO & AdSense Architecture**:
  - Static SSG export (`out/`) for all 39 routes, `sitemap.xml`, `robots.txt`, and Schema.org JSON-LD (`WebApplication`, `FAQPage`, `HowTo`, `BreadcrumbList`, `CollectionPage`).
  - Zero-CLS reserved AdSense containers (`AdSlot.tsx`), GDPR/CCPA consent banner, compliance pages (`/about`, `/contact`, `/privacy-policy`, `/terms`), `public/ads.txt`, and an extensible `RewardedAdAdapter` hook for future Google Ad Manager (GAM) Rewarded Web Ads.

## Getting Started

```bash
npm install
npm run dev
```

### Verification & Static Production Build

```bash
npm test          # Run Vitest unit tests
npm run typecheck # Run TypeScript strict check
npm run build     # Export static site into ./out
```

## Optional AdSense Environment Variables

```env
NEXT_PUBLIC_ADSENSE_PUB_ID=ca-pub-xxxxxxxxxxxxxxxx
NEXT_PUBLIC_ADSENSE_SLOT_HERO=1234567890
NEXT_PUBLIC_ADSENSE_SLOT_RESULT=1234567891
NEXT_PUBLIC_ADSENSE_SLOT_GUIDE=1234567892
```
