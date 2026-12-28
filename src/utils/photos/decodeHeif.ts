import { PHOTO_PREPARE_FAILURE } from "@/constants/messages";
import { type HeifDecodeResponse } from "@/models/photos/HeifDecodeResponse";

import { type DecodedPhoto } from "./DecodedPhoto";
import { PhotoProblemError } from "./PhotoProblemError";

const UNREADABLE_MESSAGE = "That HEIC photograph could not be read. Try another one.";
const TOO_LARGE_MESSAGE =
  "That photograph has too many pixels to prepare here. Choose a smaller one, or take it at a lower resolution.";

const runHeifWorker = (bytes: Uint8Array<ArrayBuffer>) =>
  new Promise<HeifDecodeResponse>((resolve, reject) => {
    const worker = new Worker(new URL("./heifWorker.ts", import.meta.url), { type: "module" });
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

    worker.onmessage = ({ data }: MessageEvent<HeifDecodeResponse>) => {
      worker.terminate();
      resolve(data);
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new PhotoProblemError(PHOTO_PREPARE_FAILURE));
    };
    worker.postMessage(buffer, { transfer: [buffer] });
  });

/**
 * Decodes a HEIC photograph in a worker with a WebAssembly build of libheif, for browsers that
 * cannot read HEIC themselves (everything but Safari). The decoder is only fetched when it is
 * needed. The caller closes the result, like any other decoded photograph.
 */
export const decodeHeif = async (bytes: Uint8Array<ArrayBuffer>): Promise<DecodedPhoto> => {
  const response = await runHeifWorker(bytes);

  if (response.type === "unreadable") throw new PhotoProblemError(UNREADABLE_MESSAGE);
  if (response.type === "too_large") throw new PhotoProblemError(TOO_LARGE_MESSAGE);

  const { width, height, pixels } = response;
  const bitmap = await createImageBitmap(new ImageData(pixels, width, height));

  return { source: bitmap, width, height, close: () => bitmap.close() };
};
