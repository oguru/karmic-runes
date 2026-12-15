import { MAX_IMAGE_BYTES, MAX_LONG_EDGE, MAX_PIXELS, MIN_SHORT_EDGE } from "@/constants/uploads";
import { readFourCc } from "@/utils/images/readFourCc";
import { readWebpChunks } from "@/utils/images/webpChunks";

import { bytesToStream } from "./bytesToStream";
import { PhotoRefusedError } from "./photoErrors";

type PhotoFormat = "image/jpeg" | "image/png" | "image/webp";

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46];
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50];
const WEBP_FORMAT_OFFSET = 8;
const WEBP_ANIMATION_FLAG = 0x02;
const PNG_CHUNK_TYPE_OFFSET = 4;
const PNG_CHUNK_HEADER_BYTES = 8;
const PNG_CHUNK_FRAME_BYTES = 12;

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

const sniffFormat = (bytes: Uint8Array): PhotoFormat => {
  if (startsWith(bytes, JPEG_SIGNATURE)) return "image/jpeg";

  if (startsWith(bytes, PNG_SIGNATURE)) return "image/png";

  if (startsWith(bytes, RIFF_SIGNATURE) && startsWith(bytes, WEBP_SIGNATURE, WEBP_FORMAT_OFFSET)) {
    return "image/webp";
  }

  throw new PhotoRefusedError("unsupported_type");
};

const isAnimatedPng = (bytes: Uint8Array<ArrayBuffer>) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = PNG_SIGNATURE.length;

  while (offset + PNG_CHUNK_HEADER_BYTES <= bytes.length) {
    const type = readFourCc(bytes, offset + PNG_CHUNK_TYPE_OFFSET);

    if (type === "acTL") return true;

    if (type === "IDAT") return false;

    offset += PNG_CHUNK_FRAME_BYTES + view.getUint32(offset);
  }

  return false;
};

const isAnimatedWebp = (bytes: Uint8Array<ArrayBuffer>) => {
  const chunks = readWebpChunks(bytes);

  if (!chunks) throw new PhotoRefusedError("invalid_image");

  return chunks.some(
    ({ type, payload }) =>
      type === "ANIM" ||
      type === "ANMF" ||
      (type === "VP8X" && ((payload[0] ?? 0) & WEBP_ANIMATION_FLAG) !== 0)
  );
};

const isAnimated = (format: PhotoFormat, bytes: Uint8Array<ArrayBuffer>) => {
  if (format === "image/png") return isAnimatedPng(bytes);

  return format === "image/webp" && isAnimatedWebp(bytes);
};

const readInfo = async (images: ImagesBinding, bytes: Uint8Array<ArrayBuffer>) => {
  try {
    return await images.info(bytesToStream(bytes));
  } catch {
    throw new PhotoRefusedError("invalid_image");
  }
};

/**
 * Everything that can be decided about an upload before spending a transformation: size, magic
 * bytes, animation and what `IMAGES.info()` reports. Throws `PhotoRefusedError` otherwise.
 */
export const inspectPhoto = async (
  images: ImagesBinding,
  bytes: Uint8Array<ArrayBuffer>
): Promise<void> => {
  if (bytes.length > MAX_IMAGE_BYTES) throw new PhotoRefusedError("payload_too_large");

  const format = sniffFormat(bytes);

  if (isAnimated(format, bytes)) throw new PhotoRefusedError("unsupported_type");

  const info = await readInfo(images, bytes);

  if (!("width" in info)) throw new PhotoRefusedError("unsupported_type");

  if (info.format !== format || info.fileSize !== bytes.length) {
    throw new PhotoRefusedError("invalid_image");
  }

  const { width, height } = info;

  if (Math.min(width, height) < MIN_SHORT_EDGE) throw new PhotoRefusedError("image_too_small");

  if (Math.max(width, height) > MAX_LONG_EDGE || width * height > MAX_PIXELS) {
    throw new PhotoRefusedError("image_too_large");
  }
};
