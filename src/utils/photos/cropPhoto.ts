import { PHOTO_PREPARE_FAILURE } from "@/constants/messages";
import {
  CLIENT_JPEG_QUALITY,
  CLIENT_LONG_EDGE,
  CLIENT_MAX_OUTPUT_BYTES,
  CLIENT_RETRY_JPEG_QUALITY
} from "@/constants/uploads";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";

import { getCropAspect, getRegion, getTurnedSize } from "./cropGeometry";
import { type DecodedPhoto } from "./DecodedPhoto";
import { drawCrop } from "./drawCrop";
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
 * Cuts the chosen part out of a decoded photograph, turned as the crop says and no longer than the
 * client long edge, and encodes it as a JPEG, which also drops its metadata. The crop is of the
 * given `frameAspect`, or of the turned photograph's own shape. The server still treats whatever
 * arrives as untrusted.
 */
export const cropPhoto = async (
  photo: DecodedPhoto,
  crop: PhotoCrop,
  frameAspect?: number
): Promise<Blob> => {
  const turned = getTurnedSize(photo, crop.turns);
  const region = getRegion(turned, getCropAspect(turned, frameAspect), crop.zoom);
  const scale = Math.min(1, CLIENT_LONG_EDGE / Math.max(region.width, region.height));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = Math.round(region.width * scale);
  canvas.height = Math.round(region.height * scale);

  if (!context) throw new PhotoProblemError("This browser cannot prepare photographs.");

  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawCrop(context, photo, crop, region, canvas);

  const blob = await canvasToJpeg(canvas, CLIENT_JPEG_QUALITY);

  return blob.size > CLIENT_MAX_OUTPUT_BYTES
    ? canvasToJpeg(canvas, CLIENT_RETRY_JPEG_QUALITY)
    : blob;
};
