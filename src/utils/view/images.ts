import { type CSSProperties } from "react";

import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { THUMB_LONG_EDGE } from "@/constants/uploads";
import { type ImageVariant } from "@/models/images/ImageVariant";
import { type PublicImage } from "@/models/stones/PublicImage";
import { clampPhotoView, isDefaultPhotoView } from "@/utils/photos/photoView";

type PhotoStyle = CSSProperties & {
  "--photo-aspect": number;
  "--photo-turns": number;
  "--photo-zoom": number;
  "--photo-x": number;
  "--photo-y": number;
};

export const getImageUrl = (id: string, variant: ImageVariant, basePath = PUBLIC_IMAGES_PATH) =>
  variant === "large" ? `${basePath}/${id}` : `${basePath}/${id}/thumb`;

export const getThumbWidth = ({ width, height }: PublicImage) =>
  Math.round(width * Math.min(1, THUMB_LONG_EDGE / Math.max(width, height)));

/**
 * The sizes a browser may choose between, or `undefined` for a photograph that is turned or
 * zoomed: its slot says less about how many pixels it needs, so only the large one is used.
 */
export const getImageSrcSet = (image: PublicImage, basePath = PUBLIC_IMAGES_PATH) =>
  isDefaultPhotoView(image.view)
    ? `${getImageUrl(image.id, "thumb", basePath)} ${getThumbWidth(image)}w, ${getImageUrl(image.id, "large", basePath)} ${image.width}w`
    : undefined;

/**
 * How `StonePhoto` frames a photograph: whether it lies on its side, and the custom properties for
 * the shape of its frame (a `square` one, or the photograph's own, turned about if it is on its
 * side) and for how it is turned, zoomed and positioned within it.
 */
export const getPhotoFraming = (image: PublicImage, square: boolean) => {
  const { turns, zoom, x, y } = clampPhotoView(image.view);
  const sideways = turns % 2 === 1;
  const ownAspect = sideways ? image.height / image.width : image.width / image.height;
  const style: PhotoStyle = {
    "--photo-aspect": square ? 1 : ownAspect,
    "--photo-turns": turns,
    "--photo-zoom": zoom,
    "--photo-x": x,
    "--photo-y": y
  };

  return { sideways, style };
};
