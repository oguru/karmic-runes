import { MAX_VARIANT_BYTES } from "@/constants/uploads";
import { readWebpChunks } from "@/utils/images/webpChunks";

import { bytesToStream } from "./bytesToStream";
import { PhotoRefusedError } from "./photoErrors";
import { IMAGE_CHUNK_TYPES, VP8X_UNWANTED_FLAGS } from "./sanitiseWebp";

const PICTURE_CHUNK_TYPES = ["VP8 ", "VP8L"];

const hasOnlyImageData = (bytes: Uint8Array<ArrayBuffer>) => {
  const chunks = readWebpChunks(bytes);

  if (!chunks) return false;

  const everyChunkAllowed = chunks.every(({ type }) => IMAGE_CHUNK_TYPES.includes(type));
  const flagsClear = chunks.every(
    ({ type, payload }) => type !== "VP8X" || ((payload[0] ?? 0) & VP8X_UNWANTED_FLAGS) === 0
  );
  const hasPicture = chunks.some(({ type }) => PICTURE_CHUNK_TYPES.includes(type));

  return everyChunkAllowed && flagsClear && hasPicture;
};

/**
 * Checks a sanitised variant independently of the sanitiser: only image chunks remain, the size
 * is within the cap, and the Images binding still reads it as a WebP whose long edge is within
 * `longEdge`. Returns the dimensions the binding reports.
 */
export const verifyWebp = async (
  images: ImagesBinding,
  bytes: Uint8Array<ArrayBuffer>,
  longEdge: number
): Promise<{ width: number; height: number }> => {
  if (bytes.length > MAX_VARIANT_BYTES || !hasOnlyImageData(bytes)) {
    throw new PhotoRefusedError("processing_failed");
  }

  const info = await images.info(bytesToStream(bytes));

  if (
    !("width" in info) ||
    info.format !== "image/webp" ||
    info.fileSize !== bytes.length ||
    Math.max(info.width, info.height) > longEdge
  ) {
    throw new PhotoRefusedError("processing_failed");
  }

  return { width: info.width, height: info.height };
};
