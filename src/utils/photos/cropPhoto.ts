import { PHOTO_PREPARE_FAILURE } from "@/constants/messages";
import {
  CLIENT_JPEG_QUALITY,
  CLIENT_LONG_EDGE,
  CLIENT_MAX_OUTPUT_BYTES,
  CLIENT_RETRY_JPEG_QUALITY
} from "@/constants/uploads";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";

import { getFrameAspect, getRegion } from "./cropGeometry";
import { type DecodedPhoto } from "./DecodedPhoto";
import { PhotoProblemError } from "./PhotoProblemError";

const canvasToJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new PhotoProblemError(PHOTO_PREPARE_FAILURE))),
      "image/jpeg",
      quality
    );
  });

/**
 * Cuts the chosen part out of a decoded photograph, no longer than the client long edge, and
 * encodes it as a JPEG, which also drops its metadata. The crop is of the given `aspect`, or of the
 * photograph's own shape. The server still treats whatever arrives as untrusted.
 */
export const cropPhoto = async (
  photo: DecodedPhoto,
  crop: PhotoCrop,
  aspect = getFrameAspect(photo)
): Promise<Blob> => {
  const region = getRegion(photo, aspect, crop.zoom);
  const scale = Math.min(1, CLIENT_LONG_EDGE / Math.max(region.width, region.height));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = Math.round(region.width * scale);
  canvas.height = Math.round(region.height * scale);

  if (!context) throw new PhotoProblemError("This browser cannot prepare photographs.");

  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    photo.source,
    crop.x,
    crop.y,
    region.width,
    region.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  const blob = await canvasToJpeg(canvas, CLIENT_JPEG_QUALITY);

  return blob.size > CLIENT_MAX_OUTPUT_BYTES
    ? canvasToJpeg(canvas, CLIENT_RETRY_JPEG_QUALITY)
    : blob;
};
