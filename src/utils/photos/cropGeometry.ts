import { CROP_MAX_ASPECT, CROP_MIN_ASPECT, MIN_SHORT_EDGE } from "@/constants/uploads";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";

type Size = { width: number; height: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The shape of the crop frame: the photograph's own, kept between portrait and landscape limits. */
export const getFrameAspect = ({ width, height }: Size) =>
  clamp(width / height, CROP_MIN_ASPECT, CROP_MAX_ASPECT);

const getFullRegion = (photo: Size, aspect: number): Size =>
  photo.width / photo.height > aspect
    ? { width: photo.height * aspect, height: photo.height }
    : { width: photo.width, height: photo.width / aspect };

/**
 * The most the crop can zoom in. The kept part never gets a shorter side than the server accepts,
 * so a crop can always be uploaded.
 */
export const getMaxZoom = (photo: Size, aspect: number) => {
  const { width, height } = getFullRegion(photo, aspect);

  return Math.max(1, Math.min(width, height) / MIN_SHORT_EDGE);
};

/** The size, in photograph pixels, of the part that is kept at a zoom. */
export const getRegion = (photo: Size, aspect: number, zoom: number): Size => {
  const full = getFullRegion(photo, aspect);

  return { width: full.width / zoom, height: full.height / zoom };
};

/** Keeps a crop within the allowed zoom and inside the photograph. */
export const clampCrop = (photo: Size, aspect: number, crop: PhotoCrop): PhotoCrop => {
  const zoom = clamp(crop.zoom, 1, getMaxZoom(photo, aspect));
  const region = getRegion(photo, aspect, zoom);

  return {
    zoom,
    x: clamp(crop.x, 0, photo.width - region.width),
    y: clamp(crop.y, 0, photo.height - region.height)
  };
};

/** The whole frame, centred, which keeps as much of the photograph as the frame allows. */
export const getInitialCrop = (photo: Size, aspect: number): PhotoCrop => {
  const region = getRegion(photo, aspect, 1);

  return {
    zoom: 1,
    x: (photo.width - region.width) / 2,
    y: (photo.height - region.height) / 2
  };
};

/** Changes the zoom around the middle of what is currently kept. */
export const zoomCrop = (photo: Size, aspect: number, crop: PhotoCrop, zoom: number) => {
  const before = getRegion(photo, aspect, crop.zoom);
  const next = clampCrop(photo, aspect, { ...crop, zoom });
  const after = getRegion(photo, aspect, next.zoom);

  return clampCrop(photo, aspect, {
    zoom: next.zoom,
    x: crop.x + (before.width - after.width) / 2,
    y: crop.y + (before.height - after.height) / 2
  });
};

/** Moves the kept part by a distance in photograph pixels. */
export const panCrop = (photo: Size, aspect: number, crop: PhotoCrop, dx: number, dy: number) =>
  clampCrop(photo, aspect, { ...crop, x: crop.x + dx, y: crop.y + dy });

/**
 * How far the kept part is along an axis, from 0 (start) to 1 (end), or null when it cannot
 * move along that axis.
 */
export const getPosition = (offset: number, photoLength: number, regionLength: number) => {
  const slack = photoLength - regionLength;

  return slack > 0.5 ? offset / slack : null;
};
