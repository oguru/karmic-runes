import createLibheif from "libheif-js/libheif-wasm/libheif.js";
import heifWasmUrl from "libheif-js/libheif-wasm/libheif.wasm?url";

import { CLIENT_MAX_HEIF_PIXELS } from "@/constants/uploads";
import { type HeifDecodeResponse } from "@/models/photos/HeifDecodeResponse";

const RGBA_CHANNELS = 4;

/**
 * Decodes a HEIC photograph to upright RGBA pixels, for browsers that cannot. It runs in a worker
 * of its own because the WebAssembly module is compiled synchronously, which Chrome refuses on the
 * page, and because decoding takes seconds. The caller ends the worker, which frees the decoder's
 * memory.
 */
const decode = async (bytes: Uint8Array<ArrayBuffer>): Promise<HeifDecodeResponse> => {
  const wasmBinary = new Uint8Array(await (await fetch(heifWasmUrl)).arrayBuffer());
  const { HeifDecoder } = createLibheif({ wasmBinary });
  const [image] = new HeifDecoder().decode(bytes);

  if (!image) return { type: "unreadable" };

  const width = image.get_width();
  const height = image.get_height();

  if (width * height > CLIENT_MAX_HEIF_PIXELS) return { type: "too_large" };

  const target = { data: new Uint8ClampedArray(width * height * RGBA_CHANNELS), width, height };
  const pixels = await new Promise<Uint8ClampedArray<ArrayBuffer> | null>((resolve) =>
    image.display(target, (result) => resolve(result?.data ?? null))
  );

  return pixels ? { type: "decoded", width, height, pixels } : { type: "unreadable" };
};

self.onmessage = async ({ data }: MessageEvent<ArrayBuffer>) => {
  const response = await decode(new Uint8Array(data)).catch(
    (): HeifDecodeResponse => ({ type: "unreadable" })
  );

  self.postMessage(response, {
    transfer: response.type === "decoded" ? [response.pixels.buffer] : []
  });
};
