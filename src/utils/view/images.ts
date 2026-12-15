import { THUMB_LONG_EDGE } from "@/constants/uploads";
import { type ImageVariant } from "@/models/images/ImageVariant";
import { type PublicImage } from "@/models/stones/PublicImage";

export const getImageUrl = (id: string, variant: ImageVariant) =>
  variant === "large" ? `/images/${id}` : `/images/${id}/thumb`;

export const getThumbWidth = ({ width, height }: PublicImage) =>
  Math.round(width * Math.min(1, THUMB_LONG_EDGE / Math.max(width, height)));
