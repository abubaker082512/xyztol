import type { ToolCategoryId } from "./site";
import type { DetectedKind } from "@/lib/detect/fileDetector";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolHowToStep {
  name: string;
  text: string;
}

export interface ToolSpecRow {
  label: string;
  value: string;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: ToolCategoryId;
  tagline: string;
  badge: string;
  accepts: DetectedKind[];
  acceptAttr: string;
  multiple: boolean;
  entryMode: "file" | "qr-studio" | "qr-scanner";
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  heroTitle: string;
  heroSubtitle: string;
  howToSteps: ToolHowToStep[];
  specs: ToolSpecRow[];
  editorialParagraphs: string[];
  proTips: string[];
  faqs: ToolFaq[];
  relatedIds: string[];
}

export const TOOLS: ToolDefinition[] = [
  // =========================================================================
  // PDF TOOLS (10)
  // =========================================================================
  {
    id: "merge-pdf",
    slug: "merge-pdf",
    name: "Merge PDF Files Online",
    shortName: "Merge PDF",
    category: "pdf",
    tagline: "Combine multiple PDFs into one document and drag to reorder.",
    badge: "Most Popular",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: true,
    entryMode: "file",
    seoTitle: "Merge PDF Online Free — Combine PDF Files Privately | FreeTechTools.online",
    seoDescription:
      "Combine multiple PDF files into one document directly in your browser. Drag and drop to reorder PDFs, check page counts, and download with zero server uploads.",
    keywords: ["merge pdf", "combine pdf files", "join pdf online free", "merge pdf no upload"],
    heroTitle: "Merge PDF Files",
    heroSubtitle: "Drop two or more PDFs, drag cards into your exact page order, and download one combined PDF instantly.",
    howToSteps: [
      { name: "Drop your PDF files", text: "Select or drag two or more PDF documents into the Smart Workspace. Page counts are read locally in milliseconds." },
      { name: "Reorder documents", text: "Drag and drop the PDF cards to set the exact sequence for your final combined document." },
      { name: "Merge and download", text: "Click Merge PDF to assemble every page losslessly in browser memory and save the finished file." },
    ],
    specs: [
      { label: "Processing Engine", value: "pdf-lib (100% Client-Side)" },
      { label: "File Size Limit", value: "Browser RAM only (no server cap)" },
      { label: "Watermarks", value: "None" },
      { label: "Privacy", value: "Files never leave your device" },
    ],
    editorialParagraphs: [
      "Merging PDF contracts, invoices, school packets, or scanned receipts should never require uploading confidential documents to an unknown remote server. FreeTechTools.online reads each PDF directly inside your browser using WebAssembly-accelerated JavaScript and assembles the combined document entirely in local memory.",
      "Because nothing is transmitted over the network, merging multi-megabyte reports happens instantaneously—even on slow Wi-Fi—and preserves original vector text, clickable hyperlinks, embedded fonts, and page dimensions across all source files.",
    ],
    proTips: [
      "Need to combine both images and PDFs? Drop them together and choose Images & Files to PDF.",
      "After merging, you can immediately split, compress, or add page numbers without re-uploading.",
    ],
    faqs: [
      { question: "Is there a limit on how many PDFs I can merge?", answer: "No artificial file-count limit is enforced. You can combine dozens of PDFs as long as your device has available browser memory." },
      { question: "Does merging PDFs reduce text sharpness or image quality?", answer: "No. Pages are copied structurally at the PDF object level, keeping vector text crisp and images untouched." },
      { question: "Can I reorder files before merging?", answer: "Yes. Simply drag any queued PDF card left or right before clicking Merge PDF." },
      { question: "Are my confidential PDFs uploaded anywhere?", answer: "Never. All parsing and merging happen inside your browser tab." },
    ],
    relatedIds: ["split-pdf", "organize-pdf", "compress-pdf", "add-page-numbers"],
  },
  {
    id: "split-pdf",
    slug: "split-pdf",
    name: "Split PDF & Extract Pages",
    shortName: "Split PDF",
    category: "pdf",
    tagline: "Extract specific pages, page ranges, or burst every page to a ZIP.",
    badge: "Visual Grid",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Split PDF Online Free — Extract PDF Pages by Range or Visual Grid | FreeTechTools.online",
    seoDescription:
      "Split a PDF into separate pages or extract custom page ranges like 1-3, 5, 8-10 right in your browser with live page thumbnails.",
    keywords: ["split pdf", "extract pdf pages", "pdf page extractor", "separate pdf pages free"],
    heroTitle: "Split PDF Pages",
    heroSubtitle: "Click individual page thumbnails or type ranges like 1-3, 5, 8 to extract exactly what you need.",
    howToSteps: [
      { name: "Load a PDF document", text: "Drop any PDF into the workspace to render interactive thumbnails of every page locally." },
      { name: "Select pages or ranges", text: "Click pages visually or enter custom ranges (e.g. 1-4, 7) to mark which pages to keep." },
      { name: "Export PDF or ZIP", text: "Download selected pages as one new PDF or burst every page into separate PDF files inside a ZIP archive." },
    ],
    specs: [
      { label: "Selection Modes", value: "Visual Thumbnail Click + Range Syntax (1-3, 5)" },
      { label: "Export Options", value: "Single Extracted PDF or Every Page as ZIP" },
      { label: "Rendering", value: "pdf.js + pdf-lib Client Engine" },
      { label: "Privacy", value: "Zero uploads, 100% local" },
    ],
    editorialParagraphs: [
      "Long PDF manuals, bank statements, and legal filings often contain only a handful of pages you actually need to share. Instead of printing to PDF page by page, our Split PDF workspace renders crisp visual thumbnails so you can verify and pick the exact pages with confidence.",
      "You can either extract selected pages into a single clean PDF or split every single page into its own standalone PDF packaged neatly into a downloadable ZIP file.",
    ],
    proTips: [
      "Use comma-separated ranges such as 1-3, 6, 10-12 for fast selection on 100+ page documents.",
      "Want to keep most pages and only remove 1 or 2? Switch straight to Organize PDF.",
    ],
    faqs: [
      { question: "How do I extract non-consecutive pages from a PDF?", answer: "Click any combination of page thumbnails or type ranges like 2, 5-7, 11 into the page range box." },
      { question: "Can I split every page of a PDF into separate files?", answer: "Yes. Click Split Every Page (ZIP) to download a ZIP containing one PDF per page." },
      { question: "Will bookmarks or text still be selectable?", answer: "Yes, vector text and fonts on extracted pages remain fully selectable and searchable." },
      { question: "Is Split PDF completely free?", answer: "Yes, with no watermarks, no daily limits, and no account required." },
    ],
    relatedIds: ["organize-pdf", "merge-pdf", "rotate-pdf", "pdf-to-jpg"],
  },
  {
    id: "compress-pdf",
    slug: "compress-pdf",
    name: "Compress PDF Online",
    shortName: "Compress PDF",
    category: "pdf",
    tagline: "Shrink PDF file size for email & portals with smart DPI presets.",
    badge: "Size Saver",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: true,
    entryMode: "file",
    seoTitle: "Compress PDF Online Free — Reduce PDF Size Without Losing Readability | FreeTechTools.online",
    seoDescription:
      "Reduce PDF file size locally in your browser. Choose Screen (72 DPI), eBook (150 DPI), or Print (220 DPI) presets and see exact MB savings before downloading.",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf online free", "pdf compressor no upload"],
    heroTitle: "Compress PDF Size",
    heroSubtitle: "Optimize heavy scanned PDFs and photo-filled documents to meet email or portal upload limits.",
    howToSteps: [
      { name: "Drop heavy PDF(s)", text: "Upload one or more oversized PDF files into the Smart Workspace." },
      { name: "Pick compression level", text: "Choose High Compression (72 DPI), Balanced eBook (150 DPI), or Light Print (220 DPI) and adjust JPEG quality." },
      { name: "Check savings & download", text: "Compare original vs compressed size and save your optimized PDF immediately." },
    ],
    specs: [
      { label: "Compression Presets", value: "Screen (72 DPI), Balanced (150 DPI), Print (220 DPI)" },
      { label: "Quality Control", value: "40%–95% adjustable image quantization" },
      { label: "Batch Support", value: "Single PDF or Multi-PDF ZIP" },
      { label: "Privacy", value: "100% browser-only" },
    ],
    editorialParagraphs: [
      "Scanned documents, pitch decks, and exported design portfolios frequently balloon past the 5 MB or 10 MB upload limits enforced by job portals, government websites, and email providers. Our client-side PDF compressor rebuilds bloated page streams at controlled DPI and JPEG quality right on your machine.",
      "For crisp everyday legibility at roughly 60–80% smaller file sizes, the Balanced (150 DPI) preset hits the sweet spot between sharp typography and compact byte weight.",
    ],
    proTips: [
      "If your PDF is already pure vector text without large images, compression savings will be modest—check the live savings badge.",
      "Use Screen (72 DPI) when uploading scanned IDs or receipts to strict 2 MB portals.",
    ],
    faqs: [
      { question: "How much smaller will my PDF become?", answer: "Image-heavy and scanned PDFs typically shrink by 50% to 85% using the Balanced 150 DPI or Screen 72 DPI presets." },
      { question: "Is there a file size limit?", answer: "No server cap exists because compression runs locally in your browser." },
      { question: "Which preset is best for resumes and forms?", answer: "Balanced (150 DPI) at 75% quality keeps text clear while keeping file size small." },
      { question: "Can I compress multiple PDFs at once?", answer: "Yes, drop multiple PDFs to compress them all and download individually or as a ZIP." },
    ],
    relatedIds: ["merge-pdf", "split-pdf", "image-compressor", "pdf-to-jpg"],
  },
  {
    id: "rotate-pdf",
    slug: "rotate-pdf",
    name: "Rotate PDF Pages",
    shortName: "Rotate PDF",
    category: "pdf",
    tagline: "Fix upside-down or sideways PDF pages permanently (90°, 180°, 270°).",
    badge: "Instant Fix",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Rotate PDF Pages Online Free — Permanently Save Orientation | FreeTechTools.online",
    seoDescription:
      "Rotate individual PDF pages or the entire document 90° left, 90° right, or 180° and save the corrected orientation permanently.",
    keywords: ["rotate pdf", "rotate pdf pages", "fix upside down pdf", "save rotated pdf free"],
    heroTitle: "Rotate PDF Pages",
    heroSubtitle: "Rotate all pages at once or click individual page thumbnails to fix sideways scans permanently.",
    howToSteps: [
      { name: "Upload your PDF", text: "Drop your PDF to view visual thumbnails of every page." },
      { name: "Rotate individual or all pages", text: "Click the rotate icon on any page thumbnail or use Rotate All Left/Right." },
      { name: "Save permanent PDF", text: "Download the updated PDF with orientation metadata written permanently." },
    ],
    specs: [
      { label: "Rotation Angles", value: "90° CW, 90° CCW, 180° per page or all pages" },
      { label: "Quality Loss", value: "Zero (metadata rotation only)" },
      { label: "Visual Preview", value: "Live rotated page thumbnails" },
      { label: "Privacy", value: "100% Browser-Based" },
    ],
    editorialParagraphs: [
      "Scanners and phone camera apps often save documents rotated 90 degrees sideways or completely upside down. Viewing them rotated in a reader doesn't fix the actual file when you email it to someone else.",
      "Our Rotate PDF tool updates each page's intrinsic PDF rotation angle using pdf-lib without re-encoding or degrading text and images—giving you a permanently upright file in seconds.",
    ],
    proTips: [
      "You can rotate, reorder, and delete unwanted blank pages together in Organize PDF.",
    ],
    faqs: [
      { question: "Can I rotate just page 3 without rotating the rest?", answer: "Yes! Click the rotate button directly on page 3's thumbnail card." },
      { question: "Does rotating a PDF reduce quality?", answer: "No. Rotation changes page orientation metadata without re-compressing content." },
      { question: "Will the rotation stay saved when opened in Adobe Acrobat or Chrome?", answer: "Yes, the rotation is saved permanently inside the exported PDF." },
    ],
    relatedIds: ["organize-pdf", "split-pdf", "merge-pdf", "watermark-pdf"],
  },
  {
    id: "organize-pdf",
    slug: "organize-pdf",
    name: "Organize, Reorder & Delete PDF Pages",
    shortName: "Organize PDF",
    category: "pdf",
    tagline: "Drag to reorder pages, rotate sideways sheets, or delete blank pages.",
    badge: "All-in-One Editor",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Organize PDF Pages Online Free — Reorder, Rotate & Delete Pages | FreeTechTools.online",
    seoDescription:
      "Visually rearrange PDF page order with drag-and-drop, delete unwanted pages, and rotate individual sheets—100% free and private in your browser.",
    keywords: ["organize pdf", "reorder pdf pages", "delete pdf pages", "rearrange pdf online"],
    heroTitle: "Organize PDF Pages",
    heroSubtitle: "Drag page thumbnails into a new order, remove unwanted pages, and rotate individual sheets before saving.",
    howToSteps: [
      { name: "Drop your PDF", text: "Every page renders locally as a clear visual thumbnail card." },
      { name: "Reorder, rotate, or delete", text: "Drag thumbnails to swap positions, click rotate on sideways pages, or remove unwanted pages." },
      { name: "Export clean PDF", text: "Click Save Organized PDF to download the restructured file immediately." },
    ],
    specs: [
      { label: "Page Operations", value: "Drag Reorder, Rotate 90°, Delete Page" },
      { label: "Quality Preservation", value: "Lossless structural page copy" },
      { label: "Watermarks", value: "None" },
      { label: "Privacy", value: "Zero server uploads" },
    ],
    editorialParagraphs: [
      "Before sending a proposal or submitting a packet, you often need to remove a blank separator page, move an appendix up, and flip one landscape chart upright. Organize PDF puts all three actions onto one visual storyboard.",
      "Every change stays lossless because pages are copied directly from the original PDF tree into your new sequence.",
    ],
    proTips: [
      "Need to combine two different PDFs first? Use Merge PDF, then switch straight to Organize PDF.",
    ],
    faqs: [
      { question: "Can I undo deleting a page before saving?", answer: "You can reset or re-drop the file anytime before clicking Save Organized PDF; your original file on disk is never modified." },
      { question: "Does reordering affect hyperlinks or selectable text?", answer: "Page content, fonts, and vector crispness remain fully intact." },
      { question: "Can I organize a 50-page PDF?", answer: "Yes, thumbnails stream incrementally so larger documents stay responsive." },
    ],
    relatedIds: ["merge-pdf", "split-pdf", "rotate-pdf", "add-page-numbers"],
  },
  {
    id: "watermark-pdf",
    slug: "watermark-pdf",
    name: "Add Watermark to PDF",
    shortName: "Watermark PDF",
    category: "pdf",
    tagline: "Stamp custom diagonal or tiled text watermarks across PDF pages.",
    badge: "Brand & Protect",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Watermark PDF Online Free — Add Custom Text Stamps Privately | FreeTechTools.online",
    seoDescription:
      "Stamp CONFIDENTIAL, DRAFT, or custom brand text across your PDF pages with adjustable opacity, font size, color, and diagonal/tiled layouts.",
    keywords: ["watermark pdf", "add watermark to pdf free", "stamp confidential on pdf", "pdf watermark online"],
    heroTitle: "Watermark PDF",
    heroSubtitle: "Stamp custom text like CONFIDENTIAL, DRAFT, or your brand name across every page with full opacity control.",
    howToSteps: [
      { name: "Upload your PDF", text: "Drop the PDF you want to stamp." },
      { name: "Customize your watermark", text: "Enter your text, choose Center Diagonal or Tiled Grid, and adjust opacity, angle, font size, and color." },
      { name: "Apply & download", text: "Download the watermarked PDF instantly—with zero server uploads." },
    ],
    specs: [
      { label: "Layouts", value: "Centered Diagonal or Multi-Tile Grid" },
      { label: "Customization", value: "Text, Color, Opacity (10%–90%), Font Size, Rotation" },
      { label: "Scope", value: "All pages" },
      { label: "Privacy", value: "100% client-side vector text stamp" },
    ],
    editorialParagraphs: [
      "Sharing draft contracts, watermarked proofs, or internal financial sheets requires clear visual marking without exposing sensitive files to third-party servers. Our tool draws crisp vector Helvetica watermark layers directly into your PDF pages.",
      "Choose a subtle 20% opacity diagonal stamp for readable drafts or a tiled grid pattern for stronger proof protection.",
    ],
    proTips: [
      "Keep opacity between 15% and 30% so underlying body text stays easy to read.",
    ],
    faqs: [
      { question: "Will the watermark cover up my text?", answer: "With opacity set between 15% and 35%, the watermark blends cleanly while underlying content stays legible." },
      { question: "Can I add a tiled watermark across the whole page?", answer: "Yes, switch Layout to Tiled Grid to repeat the text evenly across every page." },
      { question: "Does FreeTechTools add its own logo watermark?", answer: "Never. Only your custom text is added." },
    ],
    relatedIds: ["add-page-numbers", "merge-pdf", "compress-pdf", "split-pdf"],
  },
  {
    id: "add-page-numbers",
    slug: "add-page-numbers",
    name: "Add Page Numbers to PDF",
    shortName: "Page Numbers",
    category: "pdf",
    tagline: "Insert crisp page numbers (1, Page 1 of N) at any corner or footer.",
    badge: "Clean Formatting",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Add Page Numbers to PDF Online Free — Custom Position & Format | FreeTechTools.online",
    seoDescription:
      "Add clean page numbers to any PDF in seconds. Choose bottom-center, bottom-right, or top corners, customize 'Page 1 of N' format, and skip cover pages.",
    keywords: ["add page numbers to pdf", "number pdf pages online", "pdf page numbering free"],
    heroTitle: "Add Page Numbers to PDF",
    heroSubtitle: "Insert clean vector page numbers in bottom-center, corners, or 'Page X of Y' style—even skipping cover pages.",
    howToSteps: [
      { name: "Drop your PDF", text: "Load any unnumbered or merged PDF into the workspace." },
      { name: "Pick position & style", text: "Choose alignment, format ('1' or 'Page 1 of N'), starting page, and font size." },
      { name: "Generate numbered PDF", text: "Download your neatly paginated PDF immediately." },
    ],
    specs: [
      { label: "Positions", value: "Bottom Center, Bottom Right, Bottom Left, Top Right, Top Center" },
      { label: "Formats", value: "'1', 'Page 1', '1 / N', 'Page 1 of N'" },
      { label: "Cover Page Option", value: "Skip first page toggle" },
      { label: "Font Engine", value: "Vector Helvetica via pdf-lib" },
    ],
    editorialParagraphs: [
      "After merging several PDFs from different sources, page numbering is almost always missing or inconsistent. Adding unified pagination makes legal bundles, theses, and client reports effortless to reference.",
      "You can skip the title page so numbering starts cleanly on page 2, and choose between compact numbers or full 'Page X of Y' labels.",
    ],
    proTips: [
      "Enable 'Skip cover page' for reports and proposals with a full-bleed title sheet.",
    ],
    faqs: [
      { question: "Can I skip numbering the cover page?", answer: "Yes, enable 'Skip first page' and numbering starts cleanly from page 2." },
      { question: "What format options are available?", answer: "Choose between plain numbers (1), 'Page 1', '1 / N', or 'Page 1 of N'." },
      { question: "Are the numbers vector text?", answer: "Yes, they render as sharp vector typography at any zoom level." },
    ],
    relatedIds: ["merge-pdf", "watermark-pdf", "organize-pdf", "compress-pdf"],
  },
  {
    id: "pdf-to-jpg",
    slug: "pdf-to-jpg",
    name: "PDF to JPG Converter",
    shortName: "PDF to JPG",
    category: "pdf",
    tagline: "Render every PDF page as a sharp high-DPI JPG and download as ZIP.",
    badge: "High-DPI",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "PDF to JPG Converter Online Free — High-DPI Page Export | FreeTechTools.online",
    seoDescription:
      "Convert PDF pages to high-resolution JPG images online for free. Choose 1x, 2x, or 3x DPI scale, preview every page, and download individually or as a ZIP.",
    keywords: ["pdf to jpg", "convert pdf to jpeg", "pdf to image free", "pdf pages to jpg"],
    heroTitle: "PDF to JPG Converter",
    heroSubtitle: "Turn every PDF page into crisp high-resolution JPG images ready for slides, social posts, or previews.",
    howToSteps: [
      { name: "Drop a PDF file", text: "Select any PDF document right in your browser." },
      { name: "Select DPI resolution", text: "Choose Standard (1x), High-DPI (2x), or Ultra Print (3x) rendering scale." },
      { name: "Download JPGs or ZIP", text: "Save individual pages or grab every converted page in a single ZIP archive." },
    ],
    specs: [
      { label: "Output Format", value: "JPG (92% quality, white background)" },
      { label: "DPI Multipliers", value: "1x (72 DPI), 2x (144 DPI), 3x (216 DPI)" },
      { label: "Batch Export", value: "Individual JPGs or All-in-One ZIP" },
      { label: "Engine", value: "Mozilla pdf.js + HTML5 Canvas" },
    ],
    editorialParagraphs: [
      "Need to embed a PDF flyer into Instagram, drop a chart into PowerPoint, or share a single page on WhatsApp without sending an entire PDF attachment? Converting PDF pages to JPG makes every page universally viewable.",
      "Our renderer uses Mozilla's pdf.js engine at up to 3x scale so small fonts and line diagrams remain razor sharp.",
    ],
    proTips: [
      "Choose 2x High-DPI for crisp social media graphics and presentations without oversized file weights.",
    ],
    faqs: [
      { question: "Which resolution scale should I choose?", answer: "2x High-DPI is ideal for almost all web and presentation uses; choose 3x for fine-print diagrams." },
      { question: "Can I download all pages at once?", answer: "Yes, click Download All (ZIP) once rendering finishes." },
      { question: "Does it work on multi-page PDFs?", answer: "Yes, every page is rendered and previewed in a clean grid." },
    ],
    relatedIds: ["pdf-to-png", "images-to-pdf", "split-pdf", "image-compressor"],
  },
  {
    id: "pdf-to-png",
    slug: "pdf-to-png",
    name: "PDF to PNG Converter",
    shortName: "PDF to PNG",
    category: "pdf",
    tagline: "Export PDF pages as lossless high-resolution PNG images.",
    badge: "Lossless",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "PDF to PNG Converter Online Free — Lossless High-DPI Export | FreeTechTools.online",
    seoDescription:
      "Convert PDF pages to lossless PNG images in your browser at 1x, 2x, or 3x DPI. Zero JPEG compression artifacts, zero server uploads.",
    keywords: ["pdf to png", "convert pdf to png lossless", "pdf to png high resolution"],
    heroTitle: "PDF to PNG Converter",
    heroSubtitle: "Export crisp, artifact-free PNG images from any PDF page—ideal for UI mockups, docs, and technical diagrams.",
    howToSteps: [
      { name: "Drop your PDF", text: "Load any PDF file into the Smart Workspace." },
      { name: "Select PNG scale", text: "Choose 1x, 2x, or 3x DPI resolution for crisp text edges." },
      { name: "Save PNGs or ZIP", text: "Download individual page PNGs or export the complete set as a ZIP." },
    ],
    specs: [
      { label: "Output Format", value: "Lossless PNG" },
      { label: "Resolution", value: "1x / 2x / 3x DPI Scaling" },
      { label: "Artifacts", value: "Zero lossy JPEG ringing around text" },
      { label: "Privacy", value: "100% Browser-Only" },
    ],
    editorialParagraphs: [
      "Unlike JPG, PNG uses lossless compression—making it the best choice when converting PDFs filled with sharp typography, wireframes, CAD blueprints, or spreadsheets where JPEG ringing blurs thin lines.",
    ],
    proTips: [
      "Want smaller web-ready images after exporting? Switch to PNG to WebP for up to 70% smaller lossless/lossy web assets.",
    ],
    faqs: [
      { question: "Why choose PDF to PNG over PDF to JPG?", answer: "PNG avoids fuzzy JPEG compression artifacts around sharp text, tables, and diagrams." },
      { question: "Can I export all pages as one ZIP?", answer: "Yes, multi-page PDFs offer a single-click ZIP download." },
    ],
    relatedIds: ["pdf-to-jpg", "png-to-webp", "images-to-pdf", "extract-pdf-text"],
  },
  {
    id: "extract-pdf-text",
    slug: "extract-pdf-text",
    name: "Extract Text from PDF",
    shortName: "PDF to Text",
    category: "pdf",
    tagline: "Copy clean page-by-page text from PDFs or download as .TXT.",
    badge: "Instant Copy",
    accepts: ["pdf"],
    acceptAttr: "application/pdf,.pdf",
    multiple: false,
    entryMode: "file",
    seoTitle: "Extract Text from PDF Online Free — Copy or Download TXT | FreeTechTools.online",
    seoDescription:
      "Extract selectable text from any PDF document directly in your browser. Copy page text with one click or download a clean .txt file privately.",
    keywords: ["extract pdf text", "pdf to txt", "copy text from pdf online free"],
    heroTitle: "Extract Text from PDF",
    heroSubtitle: "Pull clean, structured text page-by-page from any PDF document—copy immediately or export as .TXT.",
    howToSteps: [
      { name: "Drop a PDF file", text: "Open any text-based PDF inside the workspace." },
      { name: "Review extracted text", text: "View formatted text grouped by page number along with character and word counts." },
      { name: "Copy or export .TXT", text: "Copy everything to clipboard in one click or save a plain .txt file." },
    ],
    specs: [
      { label: "Output", value: "Clipboard Copy + UTF-8 .TXT Download" },
      { label: "Metrics", value: "Word count, character count, per-page breakdown" },
      { label: "Engine", value: "pdf.js textContent layer" },
      { label: "Privacy", value: "100% Local Extraction" },
    ],
    editorialParagraphs: [
      "Copying paragraphs out of multi-page PDFs manually often grabs broken line wraps and headers. Our extractor reads the underlying PDF text stream page-by-page and compiles a clean transcript ready for editing, summarizing, or quoting.",
    ],
    proTips: [
      "Note: Scanned image-only PDFs without an embedded text layer cannot be extracted without OCR.",
    ],
    faqs: [
      { question: "Why did an image scan return zero text?", answer: "If a PDF was created from flat photos without OCR, it contains pixels rather than selectable text characters." },
      { question: "Can I copy text from all pages at once?", answer: "Yes, use Copy All Text or Download .TXT." },
    ],
    relatedIds: ["pdf-to-jpg", "split-pdf", "qr-code-scanner", "merge-pdf"],
  },

  // =========================================================================
  // IMAGE TOOLS (7)
  // =========================================================================
  {
    id: "image-compressor",
    slug: "image-compressor",
    name: "Image Compressor with Before/After Slider",
    shortName: "Compress Image",
    category: "image",
    tagline: "Shrink PNG, JPG, and WebP sizes up to 80% with live visual slider.",
    badge: "Before/After Slider",
    accepts: ["png", "jpg", "webp", "bmp", "gif"],
    acceptAttr: "image/png,image/jpeg,image/webp,image/bmp,image/gif",
    multiple: true,
    entryMode: "file",
    seoTitle: "Free Online Image Compressor — Shrink PNG, JPG & WebP Privately | FreeTechTools.online",
    seoDescription:
      "Compress PNG, JPG, and WebP images up to 80% smaller right in your browser. Inspect quality live with an interactive before/after slider and download as ZIP.",
    keywords: ["image compressor", "compress png jpg webp", "reduce image file size free", "tiny png alternative"],
    heroTitle: "Compress Images",
    heroSubtitle: "Shrink image weights for faster websites and emails—inspect every pixel with the interactive Before/After slider.",
    howToSteps: [
      { name: "Drop images", text: "Add one or multiple PNG, JPG, or WebP photos." },
      { name: "Tune quality & format", text: "Drag the quality slider and optionally convert to WebP for maximum Core Web Vitals speed." },
      { name: "Compare & download", text: "Slide the Before/After divider to verify sharpness and download individually or as a ZIP." },
    ],
    specs: [
      { label: "Supported Inputs", value: "PNG, JPG, WebP, GIF, BMP" },
      { label: "Output Formats", value: "Original, WebP, JPG, PNG" },
      { label: "Preview", value: "Interactive Split-Screen Before/After Comparison" },
      { label: "Batch Export", value: "Individual or ZIP" },
    ],
    editorialParagraphs: [
      "Unoptimized images are the #1 cause of slow Largest Contentful Paint (LCP) scores and sluggish mobile pages. Compressing photos before publishing speeds up loading, improves SEO rankings, and saves bandwidth.",
      "Unlike black-box compressors, our live Before/After divider lets you drag across the image to verify fine textures, skin tones, and text edges before downloading.",
    ],
    proTips: [
      "Setting quality to 80–85% in WebP or JPG typically cuts file size by 60–75% with zero visible difference.",
    ],
    faqs: [
      { question: "Which output format gives the smallest file size?", answer: "WebP consistently produces the smallest files while still supporting transparency." },
      { question: "Can I compress 20 images in one batch?", answer: "Yes, drop your whole batch and click Download All (ZIP)." },
    ],
    relatedIds: ["png-to-webp", "image-resizer", "images-to-pdf", "jpg-to-png"],
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    name: "Image Resizer & Social Presets",
    shortName: "Resize Image",
    category: "image",
    tagline: "Resize images by exact pixels with aspect ratio lock & social presets.",
    badge: "Pixel Exact",
    accepts: ["png", "jpg", "webp", "bmp", "gif"],
    acceptAttr: "image/png,image/jpeg,image/webp,image/bmp,image/gif",
    multiple: true,
    entryMode: "file",
    seoTitle: "Free Online Image Resizer — Exact Pixels & Social Media Presets | FreeTechTools.online",
    seoDescription:
      "Resize PNG, JPG, and WebP images to exact pixel dimensions with automatic aspect-ratio lock and presets for Instagram, YouTube thumbnails, and Open Graph.",
    keywords: ["image resizer", "resize photo pixels online", "instagram image resizer free"],
    heroTitle: "Resize Images",
    heroSubtitle: "Scale photos to exact pixel dimensions with aspect-ratio locking and one-click web/social presets.",
    howToSteps: [
      { name: "Drop your image(s)", text: "Original pixel dimensions are detected automatically." },
      { name: "Enter width/height or pick a preset", text: "Use aspect-ratio lock or tap presets like 1920×1080, 1200×630 OG, or 1080×1080." },
      { name: "Preview & download", text: "Inspect output dimensions and file size, then download single or ZIP." },
    ],
    specs: [
      { label: "Presets", value: "1080×1080 Square, 1280×720 HD, 1200×630 OG, 1920×1080 Full HD" },
      { label: "Resampling", value: "High-quality bicubic HTML5 Canvas smoothing" },
      { label: "Aspect Ratio", value: "Auto-locked toggle" },
      { label: "Batch Support", value: "Yes + ZIP archive" },
    ],
    editorialParagraphs: [
      "Consistent image dimensions keep blog grids crisp and prevent layout shift across social cards and e-commerce listings. Resize single images or entire product photo folders right inside your browser.",
    ],
    proTips: [
      "Keep 'Lock Aspect Ratio' enabled when scaling down so portraits and logos never stretch.",
    ],
    faqs: [
      { question: "Can I resize multiple images to the same width?", answer: "Yes, load a batch, set your target width, and download all resized outputs in one ZIP." },
      { question: "Does resizing support transparent PNGs?", answer: "Yes, keep output format set to PNG or WebP to preserve alpha transparency." },
    ],
    relatedIds: ["image-compressor", "png-to-webp", "image-to-ico", "images-to-pdf"],
  },
  {
    id: "png-to-webp",
    slug: "png-to-webp",
    name: "PNG to WebP Converter",
    shortName: "PNG to WebP",
    category: "image",
    tagline: "Convert PNG to ultra-fast WebP with up to 70% smaller file size & alpha.",
    badge: "Web Speed",
    accepts: ["png", "jpg", "webp"],
    acceptAttr: "image/png,image/jpeg,image/webp",
    multiple: true,
    entryMode: "file",
    seoTitle: "PNG to WebP Converter Online Free — Keep Transparency, 70% Smaller | FreeTechTools.online",
    seoDescription:
      "Convert PNG images to next-gen WebP format directly in your browser. Preserve transparent backgrounds while cutting image weight by up to 70% for Core Web Vitals.",
    keywords: ["png to webp", "convert png to webp transparent", "webp converter free"],
    heroTitle: "PNG to WebP Converter",
    heroSubtitle: "Shrink heavy PNGs into modern WebP images while preserving crisp transparent backgrounds.",
    howToSteps: [
      { name: "Drop PNG files", text: "Drag one or more PNG graphics onto the workspace." },
      { name: "Adjust WebP quality", text: "Fine-tune the quality slider (default 85%) and check the live Before/After preview." },
      { name: "Download WebP", text: "Save individual WebP files or bundle the whole batch as a ZIP." },
    ],
    specs: [
      { label: "Transparency", value: "Full Alpha Channel Preserved" },
      { label: "Average Savings", value: "55%–80% smaller than PNG" },
      { label: "Browser Support", value: "97%+ global browsers & Google PageSpeed" },
    ],
    editorialParagraphs: [
      "Google PageSpeed Insights and Lighthouse actively recommend serving images in next-gen formats like WebP instead of legacy PNGs. WebP delivers smaller file sizes while keeping full alpha transparency for logos, UI screenshots, and product cutouts.",
    ],
    proTips: [
      "85% quality WebP looks virtually identical to lossless PNG at a fraction of the byte weight.",
    ],
    faqs: [
      { question: "Does PNG to WebP keep transparent backgrounds?", answer: "Yes, WebP natively preserves PNG transparency." },
      { question: "Can I convert JPG to WebP here too?", answer: "Yes, our Smart Workspace accepts PNG, JPG, and WebP interchangeably." },
    ],
    relatedIds: ["webp-to-png", "image-compressor", "image-resizer", "image-to-svg"],
  },
  {
    id: "webp-to-png",
    slug: "webp-to-png",
    name: "WebP to PNG Converter",
    shortName: "WebP to PNG",
    category: "image",
    tagline: "Turn WebP downloads into universally compatible lossless PNGs.",
    badge: "Universal Compatibility",
    accepts: ["webp", "png", "jpg"],
    acceptAttr: "image/webp,image/png,image/jpeg",
    multiple: true,
    entryMode: "file",
    seoTitle: "WebP to PNG Converter Online Free — Instant Lossless Export | FreeTechTools.online",
    seoDescription:
      "Convert WebP images to standard PNG format right in your browser. Ideal for older editors, Word, PowerPoint, and print workflows—with zero uploads.",
    keywords: ["webp to png", "convert webp to png free", "save webp as png"],
    heroTitle: "WebP to PNG Converter",
    heroSubtitle: "Convert modern WebP images into universal PNG files compatible with every editor and office app.",
    howToSteps: [
      { name: "Drop WebP images", text: "Upload one or more .webp files." },
      { name: "Auto-convert locally", text: "The browser canvas decodes transparency and renders lossless PNGs automatically." },
      { name: "Download PNG or ZIP", text: "Save immediately with full transparency intact." },
    ],
    specs: [
      { label: "Output", value: "Lossless 32-bit RGBA PNG" },
      { label: "Transparency", value: "Preserved" },
      { label: "Batch ZIP", value: "Supported" },
    ],
    editorialParagraphs: [
      "Images saved from the modern web frequently download as .webp, which older desktop apps, legacy CMS forms, or print vendors still reject. Converting them to PNG restores universal compatibility without losing transparency.",
    ],
    proTips: [
      "Need a smaller JPG instead for email? Switch the format dropdown to JPG right inside the workspace.",
    ],
    faqs: [
      { question: "Will transparent WebP areas stay transparent in PNG?", answer: "Yes, alpha transparency transfers cleanly into the output PNG." },
      { question: "Can I batch convert dozens of WebP files?", answer: "Yes, batch convert and export as a single ZIP." },
    ],
    relatedIds: ["png-to-webp", "jpg-to-png", "png-to-jpg", "images-to-pdf"],
  },
  {
    id: "jpg-to-png",
    slug: "jpg-to-png",
    name: "JPG to PNG Converter",
    shortName: "JPG to PNG",
    category: "image",
    tagline: "Convert JPEG photos to lossless PNG for crisp editing and archiving.",
    badge: "Lossless Export",
    accepts: ["jpg", "png", "webp"],
    acceptAttr: "image/jpeg,image/png,image/webp",
    multiple: true,
    entryMode: "file",
    seoTitle: "JPG to PNG Converter Online Free — Fast Browser Conversion | FreeTechTools.online",
    seoDescription:
      "Convert JPG and JPEG photos to lossless PNG format instantly in your browser. No quality degradation, batch support, and zero server uploads.",
    keywords: ["jpg to png", "jpeg to png free", "convert jpg to png online"],
    heroTitle: "JPG to PNG Converter",
    heroSubtitle: "Convert JPG photos to lossless PNGs so repeated edits never compound JPEG compression artifacts.",
    howToSteps: [
      { name: "Drop JPG files", text: "Add single or multiple .jpg/.jpeg images." },
      { name: "Convert in browser", text: "Each image renders immediately to lossless PNG." },
      { name: "Download PNGs", text: "Save single PNGs or download all as a ZIP." },
    ],
    specs: [
      { label: "Input", value: "JPG / JPEG" },
      { label: "Output", value: "Lossless PNG" },
      { label: "Batch Support", value: "Multi-file + ZIP" },
    ],
    editorialParagraphs: [
      "Converting a JPG to PNG stops further generational loss if you plan to crop, annotate, or composite graphics repeatedly before final delivery.",
    ],
    proTips: [
      "If you need editable Photoshop layers, try our JPG to PSD converter instead.",
    ],
    faqs: [
      { question: "Why is the PNG file larger than the original JPG?", answer: "PNG stores pixels losslessly whereas JPG discards subtle color detail, so PNG files naturally occupy more bytes." },
    ],
    relatedIds: ["png-to-jpg", "jpg-to-psd", "png-to-webp", "image-to-ico"],
  },
  {
    id: "png-to-jpg",
    slug: "png-to-jpg",
    name: "PNG to JPG Converter",
    shortName: "PNG to JPG",
    category: "image",
    tagline: "Convert heavy PNGs into lightweight JPGs with custom background fill.",
    badge: "Background Fill",
    accepts: ["png", "webp", "jpg"],
    acceptAttr: "image/png,image/webp,image/jpeg",
    multiple: true,
    entryMode: "file",
    seoTitle: "PNG to JPG Converter Online Free — Custom Background Fill | FreeTechTools.online",
    seoDescription:
      "Convert PNG and WebP images to lightweight JPG format in your browser. Choose a custom background fill color for transparent areas and control JPEG quality.",
    keywords: ["png to jpg", "convert png to jpeg", "transparent png to jpg white background"],
    heroTitle: "PNG to JPG Converter",
    heroSubtitle: "Turn large PNG screenshots and graphics into compact JPGs with customizable background fill for transparent areas.",
    howToSteps: [
      { name: "Drop PNG images", text: "Upload one or more PNG or WebP files." },
      { name: "Pick background fill & quality", text: "Choose white (or any custom hex color) behind transparent pixels and set JPG quality." },
      { name: "Compare & download", text: "Verify savings with the Before/After slider and save your JPGs." },
    ],
    specs: [
      { label: "Alpha Handling", value: "Custom Solid Background Color (default #FFFFFF)" },
      { label: "Quality Control", value: "Adjustable 10%–100%" },
      { label: "Batch ZIP", value: "Supported" },
    ],
    editorialParagraphs: [
      "Because JPEG does not support transparency, naive converters often turn transparent PNG backgrounds solid black. Our converter lets you pick white or any brand background color before flattening.",
    ],
    proTips: [
      "Use white (#FFFFFF) for product photos going onto marketplaces like Amazon or Shopify.",
    ],
    faqs: [
      { question: "Why did my transparent background turn white?", answer: "JPG lacks an alpha channel, so we fill transparent pixels with clean white (#FFFFFF) by default—or any color you pick." },
    ],
    relatedIds: ["jpg-to-png", "image-compressor", "png-to-webp", "images-to-pdf"],
  },
  {
    id: "images-to-pdf",
    slug: "images-to-pdf",
    name: "Images to PDF Converter",
    shortName: "Images to PDF",
    category: "image",
    tagline: "Combine JPG, PNG, WebP, or photos into one clean, ordered PDF.",
    badge: "Drag Reorder",
    accepts: ["png", "jpg", "webp", "bmp", "gif"],
    acceptAttr: "image/png,image/jpeg,image/webp,image/bmp",
    multiple: true,
    entryMode: "file",
    seoTitle: "Images to PDF Converter Online Free — JPG & PNG to PDF | FreeTechTools.online",
    seoDescription:
      "Combine JPG, PNG, and WebP photos into a single PDF document directly in your browser. Drag to reorder pages, pick A4/Letter/Fit, and set margins.",
    keywords: ["images to pdf", "jpg to pdf", "png to pdf free", "combine photos into pdf"],
    heroTitle: "Images to PDF",
    heroSubtitle: "Turn receipts, ID scans, or photo albums into a polished A4, Letter, or exact-fit PDF—drag cards to reorder.",
    howToSteps: [
      { name: "Drop your images", text: "Add JPG, PNG, or WebP images in any order." },
      { name: "Reorder & configure layout", text: "Drag image cards to arrange page order, then pick A4, US Letter, or Fit-to-Image plus margins." },
      { name: "Build & download PDF", text: "Generate your multi-page PDF locally in seconds." },
    ],
    specs: [
      { label: "Page Sizes", value: "A4, US Letter, or Exact Fit to Image" },
      { label: "Orientation", value: "Portrait or Landscape" },
      { label: "Margins", value: "None (0pt), Standard (24pt), Wide (48pt)" },
    ],
    editorialParagraphs: [
      "Sending ten separate photo attachments looks messy and gets rejected by portals expecting a single PDF document. Dropping them into Images to PDF stitches every shot cleanly onto properly centered pages.",
    ],
    proTips: [
      "Select 'Fit to Image' with 0pt margin when building digital lookbooks or full-bleed comic/slide decks.",
    ],
    faqs: [
      { question: "Can I mix PNG and JPG images in one PDF?", answer: "Yes, every supported image format can be combined into the same PDF." },
      { question: "Can I change the page sequence before creating the PDF?", answer: "Yes, drag and drop any image card to reorder pages." },
    ],
    relatedIds: ["merge-pdf", "pdf-to-jpg", "heic-to-jpg", "compress-pdf"],
  },

  // =========================================================================
  // DESIGN & PRO CONVERTERS (6)
  // =========================================================================
  {
    id: "heic-to-jpg",
    slug: "heic-to-jpg",
    name: "HEIC to JPG / PNG Converter",
    shortName: "HEIC to JPG",
    category: "design",
    tagline: "Convert Apple iPhone .HEIC photos to standard JPG, PNG, or WebP.",
    badge: "iPhone Photos",
    accepts: ["heic"],
    acceptAttr: ".heic,.heif,image/heic,image/heif",
    multiple: true,
    entryMode: "file",
    seoTitle: "HEIC to JPG Converter Online Free — Open iPhone Photos Anywhere | FreeTechTools.online",
    seoDescription:
      "Convert Apple iPhone .HEIC and .HEIF photos to JPG, PNG, or WebP right inside your browser with zero server uploads and full batch ZIP support.",
    keywords: ["heic to jpg", "convert iphone heic to jpeg", "heic converter free private"],
    heroTitle: "HEIC to JPG Converter",
    heroSubtitle: "Decode Apple HEIC/HEIF photos locally in your browser into universally supported JPG, PNG, or WebP files.",
    howToSteps: [
      { name: "Drop HEIC/HEIF photos", text: "Select one or dozens of .heic files straight from your iPhone or iCloud folder." },
      { name: "Pick output format & quality", text: "Choose JPG, PNG, or WebP and set your preferred quality level." },
      { name: "Download or ZIP", text: "Save converted photos individually or download the entire batch as a ZIP." },
    ],
    specs: [
      { label: "Inputs", value: ".HEIC and .HEIF (ISO BMFF)" },
      { label: "Outputs", value: "JPG, PNG, WebP" },
      { label: "Engine", value: "heic2any Local Browser Decoder" },
    ],
    editorialParagraphs: [
      "iPhones save camera photos in Apple's High Efficiency Image Container (.HEIC) format to save storage, but Windows apps, job portals, and many websites still fail to open them. Converting locally avoids uploading personal family or ID photos to third-party servers.",
    ],
    proTips: [
      "If you need all converted iPhone scans inside one PDF, convert here or drop them directly after conversion into Images to PDF.",
    ],
    faqs: [
      { question: "Are my personal iPhone photos uploaded to a server?", answer: "No. The HEIC decoder runs completely inside your browser tab." },
      { question: "Can I convert multiple HEIC photos at once?", answer: "Yes, select a whole folder and download them all in one ZIP." },
    ],
    relatedIds: ["images-to-pdf", "image-compressor", "jpg-to-png", "png-to-webp"],
  },
  {
    id: "jpg-to-psd",
    slug: "jpg-to-psd",
    name: "JPG / PNG to PSD Converter",
    shortName: "Image to PSD",
    category: "design",
    tagline: "Pack single or multiple images into an editable layered Photoshop .PSD.",
    badge: "Multi-Layer PSD",
    accepts: ["jpg", "png", "webp"],
    acceptAttr: "image/jpeg,image/png,image/webp",
    multiple: true,
    entryMode: "file",
    seoTitle: "JPG to PSD Converter Online Free — Create Layered Photoshop Files | FreeTechTools.online",
    seoDescription:
      "Convert JPG, PNG, or WebP images into real Adobe Photoshop .PSD files with separate named layers directly in your browser.",
    keywords: ["jpg to psd", "png to psd", "create layered psd online free"],
    heroTitle: "JPG / PNG to PSD Converter",
    heroSubtitle: "Package one or multiple raster images into a genuine Adobe Photoshop .PSD document with named layers.",
    howToSteps: [
      { name: "Drop one or more images", text: "Each uploaded image becomes its own named layer." },
      { name: "Choose multi-layer or separate PSDs", text: "Combine all images into one multi-layer PSD or export one PSD per image." },
      { name: "Download .PSD", text: "Open directly in Adobe Photoshop, Photopea, or Affinity Photo." },
    ],
    specs: [
      { label: "Output Format", value: "Binary Adobe Photoshop .PSD" },
      { label: "Layer Mode", value: "Multi-layer stacked document or separate PSD ZIP" },
      { label: "Engine", value: "ag-psd Client Builder" },
    ],
    editorialParagraphs: [
      "When handing off assets to a designer or importing mockups into Photoshop, stacking multiple PNG cutouts or photos into a ready-to-edit multi-layer .PSD saves tedious manual copy-pasting.",
    ],
    proTips: [
      "Enable 'Include White Background Layer' if you want a solid base canvas underneath transparent PNG layers.",
    ],
    faqs: [
      { question: "Does it create real Photoshop layers?", answer: "Yes, each input image is written as an independent named layer inside the .PSD binary." },
    ],
    relatedIds: ["psd-to-png", "jpg-to-png", "image-to-svg", "image-to-ico"],
  },
  {
    id: "psd-to-png",
    slug: "psd-to-png",
    name: "PSD to PNG / JPG / WebP Converter",
    shortName: "PSD to PNG",
    category: "design",
    tagline: "Preview Photoshop .PSD files, inspect layers, and export PNG/JPG/WebP.",
    badge: "No Photoshop Needed",
    accepts: ["psd"],
    acceptAttr: ".psd,image/vnd.adobe.photoshop",
    multiple: true,
    entryMode: "file",
    seoTitle: "PSD to PNG Converter Online Free — Open & Export PSD Without Photoshop | FreeTechTools.online",
    seoDescription:
      "Open Adobe Photoshop .PSD files directly in your browser without Photoshop installed. Inspect layer names and export crisp PNG, JPG, or WebP images.",
    keywords: ["psd to png", "open psd online free", "psd to jpg converter", "view psd without photoshop"],
    heroTitle: "PSD to PNG Converter",
    heroSubtitle: "Open and flatten .PSD design files locally—inspect layer names and export crisp PNG, JPG, or WebP.",
    howToSteps: [
      { name: "Drop .PSD file(s)", text: "Parsed locally using our browser PSD engine—even if Adobe Photoshop isn't installed." },
      { name: "Select PNG, JPG, or WebP", text: "Choose lossless PNG for transparency or WebP/JPG for lightweight sharing." },
      { name: "Download image", text: "Save the rendered preview immediately." },
    ],
    specs: [
      { label: "Input", value: "Adobe Photoshop .PSD (with composite or layer fallback)" },
      { label: "Outputs", value: "PNG, JPG, WebP" },
      { label: "Layer Inspection", value: "Displays layer count & top layer names" },
    ],
    editorialParagraphs: [
      "Received a heavy .PSD file from a client or designer on a machine without Creative Cloud? Parse it safely in your browser and export ready-to-use PNG or WebP images in seconds.",
    ],
    proTips: [
      "If a PSD was saved without a composite preview, our engine automatically composites visible layers.",
    ],
    faqs: [
      { question: "Do I need Adobe Photoshop installed?", answer: "No! The entire PSD parser runs in JavaScript inside your browser." },
    ],
    relatedIds: ["jpg-to-psd", "png-to-webp", "image-to-ico", "image-compressor"],
  },
  {
    id: "image-to-svg",
    slug: "image-to-svg",
    name: "Image to Vector SVG Tracer",
    shortName: "Image to SVG",
    category: "design",
    tagline: "Trace logos and icons (PNG/JPG) into scalable vector SVG paths.",
    badge: "Vector Tracer",
    accepts: ["png", "jpg", "webp"],
    acceptAttr: "image/png,image/jpeg,image/webp",
    multiple: false,
    entryMode: "file",
    seoTitle: "Image to Vector SVG Converter Free — Trace PNG/JPG to SVG | FreeTechTools.online",
    seoDescription:
      "Trace raster logos, icons, and illustrations (PNG, JPG) into clean, infinitely scalable Vector SVG paths right in your browser.",
    keywords: ["image to svg", "png to svg vectorize", "jpg to svg tracer free"],
    heroTitle: "Image to Vector SVG",
    heroSubtitle: "Convert raster logos, icons, and line art into crisp, infinitely scalable SVG vector paths.",
    howToSteps: [
      { name: "Drop a logo or icon", text: "Works best on high-contrast logos, flat illustrations, and line art." },
      { name: "Tune vector preset & colors", text: "Switch between Logo, Line Art, Detailed, Poster, or Pixel presets and adjust color count." },
      { name: "Download or copy SVG", text: "Preview on light/dark checkerboards and download clean SVG code ready for Figma or Illustrator." },
    ],
    specs: [
      { label: "Presets", value: "Logo, Detailed, Line Art, Poster, Pixel Art" },
      { label: "Colors", value: "2 to 32 quantized palette colors" },
      { label: "Output", value: "Clean <svg> with viewBox & xmlns + Copy SVG Markup" },
    ],
    editorialParagraphs: [
      "Pixelated logos blur on retina displays and large banners. Tracing a flat PNG or JPG logo into clean vector bezier paths lets you scale it to billboard size without losing sharpness.",
    ],
    proTips: [
      "For black-and-white sketches or stamps, use the 'Line Art (2 colors)' preset for the cleanest path count.",
    ],
    faqs: [
      { question: "Are traced SVGs compatible with Figma and Illustrator?", answer: "Yes, every output includes proper xmlns, width, height, and viewBox attributes with clean vector paths." },
    ],
    relatedIds: ["svg-to-png", "image-to-ico", "png-to-webp", "jpg-to-psd"],
  },
  {
    id: "svg-to-png",
    slug: "svg-to-png",
    name: "SVG to PNG High-DPI Converter",
    shortName: "SVG to PNG",
    category: "design",
    tagline: "Render SVG files or pasted SVG code at 1x–8x Retina PNG/JPG/WebP.",
    badge: "Up to 8x DPI",
    accepts: ["svg"],
    acceptAttr: ".svg,image/svg+xml",
    multiple: true,
    entryMode: "file",
    seoTitle: "SVG to PNG Converter Online Free — Up to 8x High-DPI Export | FreeTechTools.online",
    seoDescription:
      "Convert SVG files or raw <svg> code into ultra-sharp PNG, JPG, or WebP images at 1x, 2x, 4x, or 8x resolution with transparent or custom backgrounds.",
    keywords: ["svg to png", "convert svg to high res png", "svg code to png free"],
    heroTitle: "SVG to PNG Converter",
    heroSubtitle: "Rasterize SVG files or pasted <svg> markup at crisp 1x to 8x DPI with transparent or solid backgrounds.",
    howToSteps: [
      { name: "Drop SVG files or paste <svg> code", text: "Supports both .svg uploads and pasted inline SVG markup." },
      { name: "Choose DPI scale & format", text: "Render at 1x, 2x, 4x, or 8x resolution as PNG, WebP, or JPG." },
      { name: "Download raster images", text: "Save crisp retina images individually or as a ZIP." },
    ],
    specs: [
      { label: "Scale Multipliers", value: "1x, 2x, 3x, 4x, 8x High-DPI" },
      { label: "Inputs", value: ".SVG files or pasted <svg> XML" },
      { label: "Background", value: "Transparent or Solid Custom Fill" },
    ],
    editorialParagraphs: [
      "Vector SVGs are amazing on the web, but social platforms, email newsletters, and presentation decks often require a high-resolution PNG. Rendering at 4x or 8x ensures razor-sharp edges at any display size.",
    ],
    proTips: [
      "Need a browser favicon? Switch to Image to ICO to bundle 16px through 256px frames automatically.",
    ],
    faqs: [
      { question: "Can I paste raw SVG code directly?", answer: "Yes! Paste <svg>...</svg> markup straight into the workspace." },
    ],
    relatedIds: ["image-to-svg", "image-to-ico", "png-to-webp", "image-resizer"],
  },
  {
    id: "image-to-ico",
    slug: "image-to-ico",
    name: "Image to ICO & Favicon Kit Generator",
    shortName: "Image to ICO",
    category: "design",
    tagline: "Build multi-size binary .ICO favicons (16×16 to 256×256) + HTML tags.",
    badge: "Favicon Kit",
    accepts: ["png", "jpg", "webp", "svg"],
    acceptAttr: "image/png,image/jpeg,image/webp,image/svg+xml",
    multiple: false,
    entryMode: "file",
    seoTitle: "Image to ICO Converter Free — Multi-Size Favicon.ico Generator | FreeTechTools.online",
    seoDescription:
      "Convert PNG, JPG, or SVG logos into multi-size binary .ICO favicons (16×16, 32×32, 48×48, 64×64, 128×128, 256×256) plus ready-to-copy HTML link tags.",
    keywords: ["image to ico", "png to ico", "favicon generator free", "svg to favicon ico"],
    heroTitle: "Image to ICO & Favicon Kit",
    heroSubtitle: "Generate a true multi-resolution favicon.ico (16px–256px) and copy-ready HTML head tags in seconds.",
    howToSteps: [
      { name: "Drop your square logo", text: "Upload a PNG, SVG, JPG, or WebP icon." },
      { name: "Select icon frame sizes", text: "Toggle any combination of 16, 32, 48, 64, 128, and 256 px frames." },
      { name: "Download favicon.ico", text: "Save the multi-frame .ICO binary and copy the HTML snippet for your <head>." },
    ],
    specs: [
      { label: "Frame Sizes", value: "16×16, 32×32, 48×48, 64×64, 128×128, 256×256" },
      { label: "Format", value: "Microsoft ICONDIR Multi-Frame PNG-Compressed .ICO" },
      { label: "Bonus", value: "Copyable HTML <link rel='icon'> snippet" },
    ],
    editorialParagraphs: [
      "A single 32px PNG isn't enough for crisp browser tabs, Windows taskbar pins, and bookmarks. Our binary ICO encoder packs all selected resolutions into one standards-compliant favicon.ico file.",
    ],
    proTips: [
      "Start with at least a 256×256 PNG or an SVG logo for razor-sharp 16px and 256px frames.",
    ],
    faqs: [
      { question: "Does the generated .ICO keep transparent backgrounds?", answer: "Yes, each frame is PNG-encoded with 32-bit RGBA transparency." },
    ],
    relatedIds: ["svg-to-png", "image-to-svg", "image-resizer", "png-to-webp"],
  },

  // =========================================================================
  // QR SUITE (2)
  // =========================================================================
  {
    id: "qr-code-generator",
    slug: "qr-code-generator",
    name: "Custom QR Code Generator",
    shortName: "QR Generator",
    category: "qr",
    tagline: "Create QR codes for URLs, WiFi, vCard, Email & Text—export PNG/SVG/PDF.",
    badge: "SVG + PDF Export",
    accepts: [],
    acceptAttr: "image/png,image/jpeg,image/webp",
    multiple: false,
    entryMode: "qr-studio",
    seoTitle: "Free QR Code Generator Online — URL, WiFi, vCard (PNG, SVG, PDF) | FreeTechTools.online",
    seoDescription:
      "Create custom, high-resolution QR codes for websites, WiFi networks, vCard contacts, emails, and SMS. Customize colors, add a center logo, and download PNG, SVG, or PDF.",
    keywords: ["qr code generator", "free qr generator svg", "wifi qr code generator", "vcard qr code"],
    heroTitle: "QR Code Generator",
    heroSubtitle: "Generate permanent, non-expiring QR codes for URLs, WiFi logins, vCards, or text—export crisp SVG, PNG, or PDF.",
    howToSteps: [
      { name: "Pick QR type & enter details", text: "Choose URL, Text, WiFi, vCard, Email, or SMS inside the QR Studio." },
      { name: "Customize style & error correction", text: "Pick foreground/background colors, error-correction level (L/M/Q/H), and optional center logo." },
      { name: "Download PNG, SVG, or PDF", text: "Export print-ready vector SVG/PDF or high-res PNG with zero expiration or tracking." },
    ],
    specs: [
      { label: "Payload Types", value: "URL, Plain Text, WiFi (WPA/WEP), vCard 3.0, Email, SMS" },
      { label: "Exports", value: "PNG (1024px), Vector SVG, Print-Ready PDF" },
      { label: "Expiration", value: "Static QR — Never Expires" },
    ],
    editorialParagraphs: [
      "Many 'free' QR generators sneak in dynamic redirect links that expire after 14 days unless you pay a monthly subscription. FreeTechTools.online generates pure, static ISO-standard QR codes directly in your browser—they work forever, scan offline, and never spy on your visitors.",
      "Exporting as SVG or PDF guarantees crisp print quality on restaurant menus, product packaging, business cards, and storefront posters.",
    ],
    proTips: [
      "Keep strong contrast (dark foreground on light background) and choose Level H (30%) error correction when embedding a center logo.",
    ],
    faqs: [
      { question: "Do these QR codes ever expire?", answer: "Never. They encode your URL, WiFi credentials, or text directly into the QR matrix without third-party redirects." },
      { question: "Can I make a WiFi QR code so guests scan to join?", answer: "Yes! Switch to the WiFi tab, enter your SSID and password, and print or share the code." },
      { question: "Can I download a vector SVG for printing?", answer: "Yes, download crisp scalable SVG or print-ready PDF." },
    ],
    relatedIds: ["qr-code-scanner", "image-to-svg", "svg-to-png", "images-to-pdf"],
  },
  {
    id: "qr-code-scanner",
    slug: "qr-code-scanner",
    name: "QR Code Scanner (Camera, Image & PDF)",
    shortName: "QR Scanner",
    category: "qr",
    tagline: "Scan QR codes via live webcam, uploaded photos, or multi-page PDFs.",
    badge: "Camera + PDF + Image",
    accepts: ["png", "jpg", "webp", "pdf", "bmp", "gif"],
    acceptAttr: "image/png,image/jpeg,image/webp,application/pdf,.pdf",
    multiple: true,
    entryMode: "qr-scanner",
    seoTitle: "Free Online QR Code Scanner — Webcam, Image Upload & PDF QR Reader | FreeTechTools.online",
    seoDescription:
      "Scan QR codes online using your webcam, by dropping a screenshot/photo, or by extracting QR codes hidden inside multi-page PDF documents—100% private.",
    keywords: ["qr code scanner online", "scan qr from image", "scan qr from pdf", "webcam qr reader free"],
    heroTitle: "QR Code Scanner",
    heroSubtitle: "Decode QR codes instantly from a live camera feed, pasted screenshot (Ctrl+V), image file, or PDF document.",
    howToSteps: [
      { name: "Choose scan source", text: "Start your webcam, paste a screenshot (Ctrl+V), or drop any image or PDF file." },
      { name: "Automatic decoding", text: "Our jsQR engine scans camera frames or renders PDF pages locally to locate every QR code." },
      { name: "Copy or open safely", text: "Inspect the decoded URL/text/WiFi payload first before clicking Copy or Open Link." },
    ],
    specs: [
      { label: "Sources", value: "Live Webcam, Image Upload, Ctrl+V Paste, Multi-Page PDF" },
      { label: "Decoder", value: "Pure-JS jsQR Local Engine" },
      { label: "Privacy", value: "Camera frames never leave your device" },
    ],
    editorialParagraphs: [
      "Whether someone emailed you a QR code inside a PDF invoice, you took a screenshot on desktop, or you need to read a printed label with your laptop webcam, FreeTechTools.online decodes it right away without installing any mobile app.",
      "We always display the full decoded text or URL first so you can inspect suspicious links safely before opening them.",
    ],
    proTips: [
      "Press Ctrl+V anywhere on the page after taking a screenshot to decode a QR code in under half a second.",
    ],
    faqs: [
      { question: "Can it scan QR codes inside a PDF file?", answer: "Yes! Drop a PDF and our scanner inspects every page locally to extract any embedded QR codes." },
      { question: "Is my webcam video recorded or uploaded?", answer: "Never. Video frames are analyzed purely inside your browser memory." },
    ],
    relatedIds: ["qr-code-generator", "pdf-to-jpg", "extract-pdf-text", "images-to-pdf"],
  },
];

export const TOOLS_BY_ID: Record<string, ToolDefinition> = Object.fromEntries(
  TOOLS.map((t) => [t.id, t])
);

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}
