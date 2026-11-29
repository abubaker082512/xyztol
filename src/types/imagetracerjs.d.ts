declare module "imagetracerjs" {
  interface ImageTracerOptions {
    numberofcolors?: number;
    ltres?: number;
    qtres?: number;
    pathomit?: number;
    blurradius?: number;
    strokewidth?: number;
    roundcoords?: number;
    colorsampling?: number;
    colorquantcycles?: number;
    rightangleenhance?: boolean;
    viewbox?: boolean;
  }

  interface ImageTracerStatic {
    imagedataToSVG(imgdata: ImageData, options?: ImageTracerOptions): string;
  }

  const ImageTracer: ImageTracerStatic;
  export default ImageTracer;
}
