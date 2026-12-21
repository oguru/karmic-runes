import { type ImageVariant } from "@/models/images/ImageVariant";

export const MEBIBYTE = 1024 * 1024;

export const THUMB_LONG_EDGE = 640;

export const IMAGE_VARIANT_SPECS: Record<ImageVariant, { longEdge: number; quality: number }> = {
  large: { longEdge: 1600, quality: 80 },
  thumb: { longEdge: THUMB_LONG_EDGE, quality: 75 }
};

export const TRANSFORMATIONS_PER_PHOTO = Object.keys(IMAGE_VARIANT_SPECS).length;

export const MIN_SHORT_EDGE = 320;
export const MAX_LONG_EDGE = 2400;
export const MAX_PIXELS = 6_000_000;
export const MAX_REQUEST_BYTES = 3.25 * MEBIBYTE;
export const MAX_IMAGE_BYTES = 3 * MEBIBYTE;
export const MAX_VARIANT_BYTES = MEBIBYTE;

export const PHOTO_FIELD = "photo";
export const UPLOAD_FILE_NAME = "photo.jpg";
export const MAX_PHOTOS_PER_CHAPTER = 6;

export const PHOTO_FILE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export const CLIENT_MAX_ORIGINAL_BYTES = 20 * MEBIBYTE;
export const CLIENT_MAX_HEIF_PIXELS = 50_000_000;
export const CLIENT_LONG_EDGE = 1600;
export const CLIENT_JPEG_QUALITY = 0.85;
export const CLIENT_RETRY_JPEG_QUALITY = 0.7;
export const CLIENT_MAX_OUTPUT_BYTES = 2.5 * MEBIBYTE;
export const CROP_MIN_ASPECT = 4 / 5;
export const CROP_MAX_ASPECT = 5 / 4;
export const CROP_PREVIEW_LONG_EDGE = 1024;
