/** The parts of libheif-js's WebAssembly build that the HEIC worker uses; the package types do not cover them. */
declare module "libheif-js/libheif-wasm/libheif.js" {
  type HeifPixels = { data: Uint8ClampedArray<ArrayBuffer>; width: number; height: number };

  type HeifImage = {
    get_width: () => number;
    get_height: () => number;
    display: (target: HeifPixels, onDone: (pixels: HeifPixels | null) => void) => void;
    free: () => void;
  };

  type HeifDecoder = { decode: (bytes: Uint8Array) => HeifImage[] };

  type Libheif = { HeifDecoder: new () => HeifDecoder };

  const createLibheif: (options: { wasmBinary: Uint8Array }) => Libheif;

  export default createLibheif;
}
