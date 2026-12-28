import { CLIENT_MAX_ORIGINAL_BYTES, MEBIBYTE, MIN_SHORT_EDGE } from "@/constants/uploads";
import { detectPhotoFormat } from "@/utils/images/detectPhotoFormat";
import { readFourCc } from "@/utils/images/readFourCc";

import { type DecodedPhoto } from "./DecodedPhoto";
import { decodeHeif } from "./decodeHeif";
import { PhotoProblemError } from "./PhotoProblemError";

const HEAD_BYTES = 16;
const FTYP_OFFSET = 4;
const BRAND_OFFSET = 8;
const HEIF_BRANDS = ["heic", "heif", "heix", "hevc", "hevx", "mif1", "msf1"];

const UNREADABLE_MESSAGE = "That photograph could not be read. Try another one.";

/**
 * Reads the chosen file into memory before any other use of it. Android's system and Google Photos
 * pickers hand Chrome a short-lived handle: touching `.size` or `.slice()` first, or reading the
 * bytes in a worker, can make the rest of the read fail.
 */
const materialiseChosenPhoto = async (file: Blob): Promise<Uint8Array<ArrayBuffer>> => {
  try {
    return new Uint8Array(await file.arrayBuffer());
  } catch {
    throw new PhotoProblemError(UNREADABLE_MESSAGE);
  }
};

const isHeif = (head: Uint8Array) =>
  readFourCc(head, FTYP_OFFSET) === "ftyp" && HEIF_BRANDS.includes(readFourCc(head, BRAND_OFFSET));

const decodeWithImageElement = async (bytes: Uint8Array<ArrayBuffer>): Promise<DecodedPhoto> => {
  const url = URL.createObjectURL(new Blob([bytes]));
  const image = new Image();

  image.src = url;

  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);

    throw new PhotoProblemError(UNREADABLE_MESSAGE);
  }

  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    close: () => URL.revokeObjectURL(url)
  };
};

const decodeNatively = async (bytes: Uint8Array<ArrayBuffer>): Promise<DecodedPhoto> => {
  const file = new Blob([bytes]);

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close()
    };
  } catch {
    return decodeWithImageElement(bytes);
  }
};

/** Safari reads HEIC itself; every other browser falls back to the WebAssembly decoder. */
const decode = async (bytes: Uint8Array<ArrayBuffer>, heif: boolean): Promise<DecodedPhoto> => {
  if (!heif) return decodeNatively(bytes);

  try {
    return await decodeNatively(bytes);
  } catch {
    return decodeHeif(bytes);
  }
};

/** Checks the size and the first bytes of a chosen file, and says whether it is a HEIC photograph. */
const checkBytes = (bytes: Uint8Array<ArrayBuffer>) => {
  if (bytes.length > CLIENT_MAX_ORIGINAL_BYTES) {
    throw new PhotoProblemError(
      `That photograph is larger than ${CLIENT_MAX_ORIGINAL_BYTES / MEBIBYTE} MB. Choose a smaller one.`
    );
  }

  const head = bytes.subarray(0, Math.min(bytes.length, HEAD_BYTES));

  if (isHeif(head)) return true;

  if (!detectPhotoFormat(head)) {
    throw new PhotoProblemError(
      "That file is not a photograph. Choose a JPEG, PNG, WebP or HEIC image."
    );
  }

  return false;
};

/**
 * Checks and decodes a chosen photograph, upright, ready to be cropped with `cropPhoto`. HEIC
 * photographs are decoded here too, so the server only ever receives what `cropPhoto` encodes. The
 * caller closes it when done.
 */
export const readPhoto = async (file: Blob): Promise<DecodedPhoto> => {
  const bytes = await materialiseChosenPhoto(file);
  const heif = checkBytes(bytes);
  const photo = await decode(bytes, heif);

  if (Math.min(photo.width, photo.height) < MIN_SHORT_EDGE) {
    photo.close();

    throw new PhotoProblemError(
      `That photograph is too small. Its shorter side needs to be at least ${MIN_SHORT_EDGE} pixels.`
    );
  }

  return photo;
};
