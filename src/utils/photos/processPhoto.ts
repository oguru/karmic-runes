import {
  CLIENT_JPEG_QUALITY,
  CLIENT_LONG_EDGE,
  CLIENT_MAX_ORIGINAL_BYTES,
  CLIENT_MAX_OUTPUT_BYTES,
  CLIENT_RETRY_JPEG_QUALITY,
  MEBIBYTE,
  MIN_SHORT_EDGE
} from "@/constants/uploads";
import { detectPhotoFormat } from "@/utils/images/detectPhotoFormat";
import { readFourCc } from "@/utils/images/readFourCc";

const HEAD_BYTES = 16;
const FTYP_OFFSET = 4;
const BRAND_OFFSET = 8;
const HEIF_BRANDS = ["heic", "heix", "hevc", "hevx", "mif1", "msf1"];

/**
 * A photograph the browser cannot prepare, with a message written for the person choosing it.
 */
export class PhotoProblemError extends Error {}

type Decoded = { source: CanvasImageSource; width: number; height: number; close: () => void };

const isHeif = (head: Uint8Array) =>
  readFourCc(head, FTYP_OFFSET) === "ftyp" && HEIF_BRANDS.includes(readFourCc(head, BRAND_OFFSET));

const decodeWithImageElement = async (file: Blob): Promise<Decoded> => {
  const url = URL.createObjectURL(file);
  const image = new Image();

  image.src = url;

  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);

    throw new PhotoProblemError("That photograph could not be read. Try another one.");
  }

  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    close: () => URL.revokeObjectURL(url)
  };
};

const decode = async (file: Blob): Promise<Decoded> => {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close()
    };
  } catch {
    return decodeWithImageElement(file);
  }
};

const canvasToJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(
              new PhotoProblemError("That photograph could not be prepared. Try another one.")
            ),
      "image/jpeg",
      quality
    );
  });

const checkFile = async (file: File) => {
  if (file.size > CLIENT_MAX_ORIGINAL_BYTES) {
    throw new PhotoProblemError(
      `That photograph is larger than ${CLIENT_MAX_ORIGINAL_BYTES / MEBIBYTE} MB. Choose a smaller one.`
    );
  }

  const head = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());

  if (isHeif(head)) {
    throw new PhotoProblemError(
      "That photograph is in a format browsers cannot read (HEIC). Choose a JPEG, PNG or WebP image."
    );
  }

  if (!detectPhotoFormat(head)) {
    throw new PhotoProblemError("That file is not a photograph. Choose a JPEG, PNG or WebP image.");
  }
};

/**
 * Prepares a chosen photograph for upload: upright, no longer than the client long edge and
 * re-encoded as a JPEG, which also drops its metadata. The server still treats whatever arrives as
 * untrusted.
 */
export const processPhoto = async (file: File): Promise<Blob> => {
  await checkFile(file);

  const decoded = await decode(file);

  try {
    const { width, height } = decoded;

    if (Math.min(width, height) < MIN_SHORT_EDGE) {
      throw new PhotoProblemError(
        `That photograph is too small. Its shorter side needs to be at least ${MIN_SHORT_EDGE} pixels.`
      );
    }

    const scale = Math.min(1, CLIENT_LONG_EDGE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    if (!context) throw new PhotoProblemError("This browser cannot prepare photographs.");

    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);

    const blob = await canvasToJpeg(canvas, CLIENT_JPEG_QUALITY);

    return blob.size > CLIENT_MAX_OUTPUT_BYTES
      ? canvasToJpeg(canvas, CLIENT_RETRY_JPEG_QUALITY)
      : blob;
  } finally {
    decoded.close();
  }
};
