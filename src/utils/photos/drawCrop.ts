import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type PhotoSize } from "@/models/photos/PhotoSize";

import { getTurnedSize } from "./cropGeometry";
import { type DecodedPhoto } from "./DecodedPhoto";

const QUARTER_TURN_RADIANS = Math.PI / 2;

/**
 * Draws the kept part of a photograph, turned as the crop says, so that it fills a canvas of the
 * `destination` size. `region` is the size of the kept part in photograph pixels. The one place the
 * crop and its turns are put on a canvas, for both the preview and the upload.
 */
export const drawCrop = (
  context: CanvasRenderingContext2D,
  photo: DecodedPhoto,
  crop: PhotoCrop,
  region: PhotoSize,
  destination: PhotoSize
) => {
  const turned = getTurnedSize(photo, crop.turns);

  context.save();
  context.imageSmoothingQuality = "high";
  context.scale(destination.width / region.width, destination.height / region.height);
  context.translate(-crop.x, -crop.y);
  context.translate(turned.width / 2, turned.height / 2);
  context.rotate(crop.turns * QUARTER_TURN_RADIANS);
  context.drawImage(photo.source, -photo.width / 2, -photo.height / 2);
  context.restore();
};
