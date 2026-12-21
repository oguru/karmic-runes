import { CLIENT_MAX_ORIGINAL_BYTES, MEBIBYTE, MIN_SHORT_EDGE } from "@/constants/uploads";
import { detectPhotoFormat } from "@/utils/images/detectPhotoFormat";
import { readFourCc } from "@/utils/images/readFourCc";

import { type DecodedPhoto } from "./DecodedPhoto";
import { decodeHeif } from "./decodeHeif";
import { PhotoProblemError } from "./PhotoProblemError";

const HEAD_BYTES = 16;
const FTYP_OFFSET = 4;
const BRAND_OFFSET = 8;
const HEIF_BRANDS = ["heic", "heix", "hevc", "hevx", "mif1", "msf1"];

const isHeif = (head: Uint8Array) =>
  readFourCc(head, FTYP_OFFSET) === "ftyp" && HEIF_BRANDS.includes(readFourCc(head, BRAND_OFFSET));

const decodeWithImageElement = async (file: Blob): Promise<DecodedPhoto> => {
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

const decodeNatively = async (file: Blob): Promise<DecodedPhoto> => {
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

/** Safari reads HEIC itself; every other browser falls back to the WebAssembly decoder. */
const decode = async (file: Blob, heif: boolean): Promise<DecodedPhoto> => {
  if (!heif) return decodeNatively(file);

  try {
    return await decodeNatively(file);
  } catch {
    return decodeHeif(file);
  }
};

/** Checks the size and the first bytes of a chosen file, and says whether it is a HEIC photograph. */
const checkFile = async (file: Blob) => {
  if (file.size > CLIENT_MAX_ORIGINAL_BYTES) {
    throw new PhotoProblemError(
      `That photograph is larger than ${CLIENT_MAX_ORIGINAL_BYTES / MEBIBYTE} MB. Choose a smaller one.`
    );
  }

  const head = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());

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
  const heif = await checkFile(file);
  const photo = await decode(file, heif);

  if (Math.min(photo.width, photo.height) < MIN_SHORT_EDGE) {
    photo.close();

    throw new PhotoProblemError(
      `That photograph is too small. Its shorter side needs to be at least ${MIN_SHORT_EDGE} pixels.`
    );
  }

  return photo;
};
