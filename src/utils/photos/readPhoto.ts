import { CLIENT_MAX_ORIGINAL_BYTES, MEBIBYTE, MIN_SHORT_EDGE } from "@/constants/uploads";
import { detectPhotoFormat } from "@/utils/images/detectPhotoFormat";
import { readFourCc } from "@/utils/images/readFourCc";

import { type DecodedPhoto } from "./DecodedPhoto";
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

const decode = async (file: Blob): Promise<DecodedPhoto> => {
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
 * Checks and decodes a chosen photograph, upright, ready to be cropped with `cropPhoto`. The
 * caller closes it when done.
 */
export const readPhoto = async (file: File): Promise<DecodedPhoto> => {
  await checkFile(file);

  const photo = await decode(file);

  if (Math.min(photo.width, photo.height) < MIN_SHORT_EDGE) {
    photo.close();

    throw new PhotoProblemError(
      `That photograph is too small. Its shorter side needs to be at least ${MIN_SHORT_EDGE} pixels.`
    );
  }

  return photo;
};
