import { readFourCc } from "./readFourCc";

export type WebpChunk = { type: string; payload: Uint8Array<ArrayBuffer> };

const RIFF_HEADER_BYTES = 12;
const CHUNK_HEADER_BYTES = 8;
const FOUR_CC_BYTES = 4;

const isWebp = (bytes: Uint8Array) =>
  bytes.length >= RIFF_HEADER_BYTES &&
  readFourCc(bytes, 0) === "RIFF" &&
  readFourCc(bytes, 8) === "WEBP";

/**
 * The chunks of a WebP file in order, or `null` when it is not a well-formed WebP. Well-formed
 * means the RIFF size matches the file and every chunk fits exactly inside it.
 */
export const readWebpChunks = (bytes: Uint8Array<ArrayBuffer>): WebpChunk[] | null => {
  if (!isWebp(bytes)) return null;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (view.getUint32(FOUR_CC_BYTES, true) !== bytes.length - CHUNK_HEADER_BYTES) return null;

  const chunks: WebpChunk[] = [];
  let offset = RIFF_HEADER_BYTES;

  while (offset < bytes.length) {
    if (offset + CHUNK_HEADER_BYTES > bytes.length) return null;

    const size = view.getUint32(offset + FOUR_CC_BYTES, true);
    const payloadStart = offset + CHUNK_HEADER_BYTES;
    const paddedSize = size + (size % 2);

    if (payloadStart + paddedSize > bytes.length) return null;

    chunks.push({
      type: readFourCc(bytes, offset),
      payload: bytes.subarray(payloadStart, payloadStart + size)
    });
    offset = payloadStart + paddedSize;
  }

  return chunks;
};

/**
 * Assembles a WebP file from chunks, adding the RIFF header, chunk sizes and padding bytes.
 */
export const writeWebp = (chunks: WebpChunk[]): Uint8Array<ArrayBuffer> => {
  const bodyBytes = chunks.reduce(
    (total, { payload }) => total + CHUNK_HEADER_BYTES + payload.length + (payload.length % 2),
    FOUR_CC_BYTES
  );
  const output = new Uint8Array(CHUNK_HEADER_BYTES + bodyBytes);
  const view = new DataView(output.buffer);
  const encoder = new TextEncoder();

  output.set(encoder.encode("RIFF"), 0);
  view.setUint32(FOUR_CC_BYTES, bodyBytes, true);
  output.set(encoder.encode("WEBP"), CHUNK_HEADER_BYTES);

  let offset = RIFF_HEADER_BYTES;

  for (const { type, payload } of chunks) {
    output.set(encoder.encode(type), offset);
    view.setUint32(offset + FOUR_CC_BYTES, payload.length, true);
    output.set(payload, offset + CHUNK_HEADER_BYTES);
    offset += CHUNK_HEADER_BYTES + payload.length + (payload.length % 2);
  }

  return output;
};
