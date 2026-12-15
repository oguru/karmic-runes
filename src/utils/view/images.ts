import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { THUMB_LONG_EDGE } from "@/constants/uploads";
import { type ImageVariant } from "@/models/images/ImageVariant";
import { type PublicImage } from "@/models/stones/PublicImage";

export const getImageUrl = (id: string, variant: ImageVariant, basePath = PUBLIC_IMAGES_PATH) =>
  variant === "large" ? `${basePath}/${id}` : `${basePath}/${id}/thumb`;

export const getThumbWidth = ({ width, height }: PublicImage) =>
  Math.round(width * Math.min(1, THUMB_LONG_EDGE / Math.max(width, height)));

export const getImageSrcSet = (image: PublicImage, basePath = PUBLIC_IMAGES_PATH) =>
  `${getImageUrl(image.id, "thumb", basePath)} ${getThumbWidth(image)}w, ${getImageUrl(image.id, "large", basePath)} ${image.width}w`;
