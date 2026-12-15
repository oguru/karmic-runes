import { readWebpChunks, type WebpChunk, writeWebp } from "@/utils/images/webpChunks";

import { PhotoRefusedError } from "./photoErrors";

export const IMAGE_CHUNK_TYPES = ["VP8 ", "VP8L", "VP8X", "ALPH"];

const VP8X_PAYLOAD_BYTES = 10;
const VP8X_ICC_FLAG = 0x20;
const VP8X_EXIF_FLAG = 0x08;
const VP8X_XMP_FLAG = 0x04;
const VP8X_ANIMATION_FLAG = 0x02;

export const VP8X_UNWANTED_FLAGS =
  VP8X_ICC_FLAG | VP8X_EXIF_FLAG | VP8X_XMP_FLAG | VP8X_ANIMATION_FLAG;

const withoutUnwantedFlags = (chunk: WebpChunk): WebpChunk => {
  if (chunk.type !== "VP8X") return chunk;

  if (chunk.payload.length !== VP8X_PAYLOAD_BYTES) throw new PhotoRefusedError("processing_failed");

  const payload = chunk.payload.slice();

  payload[0] = (payload[0] ?? 0) & ~VP8X_UNWANTED_FLAGS;

  return { type: chunk.type, payload };
};

/**
 * Rewrites a WebP so that only image data survives. The Images binding cannot be told to drop
 * metadata and may return its input untouched, so this runs on every output: it keeps the image
 * chunks, clears the metadata and animation flags in `VP8X` and rebuilds the RIFF container.
 */
export const sanitiseWebp = (bytes: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> => {
  const chunks = readWebpChunks(bytes);

  if (!chunks || chunks.some(({ type }) => type === "ANIM" || type === "ANMF")) {
    throw new PhotoRefusedError("processing_failed");
  }

  return writeWebp(
    chunks.filter(({ type }) => IMAGE_CHUNK_TYPES.includes(type)).map(withoutUnwantedFlags)
  );
};
