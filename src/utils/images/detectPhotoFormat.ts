export type PhotoFormat = "image/jpeg" | "image/png" | "image/webp";

export const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46];
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50];
const WEBP_FORMAT_OFFSET = 8;

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

/**
 * The photograph format named by the first bytes (never by a file name or type), or `null` for
 * anything else.
 */
export const detectPhotoFormat = (bytes: Uint8Array): PhotoFormat | null => {
  if (startsWith(bytes, JPEG_SIGNATURE)) return "image/jpeg";

  if (startsWith(bytes, PNG_SIGNATURE)) return "image/png";

  if (startsWith(bytes, RIFF_SIGNATURE) && startsWith(bytes, WEBP_SIGNATURE, WEBP_FORMAT_OFFSET)) {
    return "image/webp";
  }

  return null;
};
