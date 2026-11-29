export async function getPdfLib() {
  return await import("pdf-lib");
}

let pdfjsConfigured = false;
export async function getPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  if (!pdfjsConfigured && typeof window !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/workers/pdf.worker.min.mjs";
    pdfjsConfigured = true;
  }
  return pdfjsLib;
}

export async function getJSZip() {
  const mod = await import("jszip");
  return mod.default;
}

export async function getAgPsd() {
  return await import("ag-psd");
}

export async function getHeic2Any() {
  const mod = await import("heic2any");
  return mod.default;
}

export async function getImageTracer() {
  const mod = await import("imagetracerjs");
  return mod.default;
}
