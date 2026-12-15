import { type ImageVariant } from "@/models/images/ImageVariant";

export const MEBIBYTE = 1024 * 1024;

export const THUMB_LONG_EDGE = 640;

export const IMAGE_VARIANT_SPECS: Record<ImageVariant, { longEdge: number; quality: number }> = {
  large: { longEdge: 1600, quality: 80 },
  thumb: { longEdge: THUMB_LONG_EDGE, quality: 75 }
};

export const MIN_SHORT_EDGE = 480;
export const MAX_LONG_EDGE = 2400;
export const MAX_PIXELS = 6_000_000;
export const MAX_REQUEST_BYTES = 3.25 * MEBIBYTE;
export const MAX_IMAGE_BYTES = 3 * MEBIBYTE;
export const MAX_VARIANT_BYTES = MEBIBYTE;
