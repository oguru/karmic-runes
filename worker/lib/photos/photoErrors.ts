import { MAX_IMAGE_BYTES, MEBIBYTE, MIN_SHORT_EDGE } from "@/constants/uploads";

const PHOTO_REFUSALS = {
  payload_too_large: {
    status: 413,
    message: `That photograph is too large. Choose one under ${MAX_IMAGE_BYTES / MEBIBYTE} MB.`
  },
  unsupported_type: {
    status: 415,
    message: "That file is not a photograph. Choose a JPEG, PNG or WebP image that is not animated."
  },
  missing_photo: { status: 422, message: "Choose a photograph to upload." },
  invalid_image: { status: 422, message: "That photograph could not be read. Try another one." },
  image_too_small: {
    status: 422,
    message: `That photograph is too small. Its shorter side needs to be at least ${MIN_SHORT_EDGE} pixels.`
  },
  image_too_large: {
    status: 422,
    message: "That photograph has too many pixels. Choose a smaller one."
  },
  processing_failed: {
    status: 500,
    message: "We could not process that photograph. Please try again."
  }
} as const;

export type PhotoRefusalCode = keyof typeof PHOTO_REFUSALS;

/**
 * An upload the pipeline refuses. `status` and `message` are safe to send to the client as they
 * are; the response body is `{ code, message }`.
 */
export class PhotoRefusedError extends Error {
  readonly code: PhotoRefusalCode;
  readonly status: (typeof PHOTO_REFUSALS)[PhotoRefusalCode]["status"];

  constructor(code: PhotoRefusalCode) {
    super(PHOTO_REFUSALS[code].message);
    this.code = code;
    this.status = PHOTO_REFUSALS[code].status;
  }
}
