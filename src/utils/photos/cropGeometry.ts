import { QUARTER_TURNS } from "@/constants/photoView";
import { CROP_MAX_ASPECT, CROP_MIN_ASPECT, MIN_SHORT_EDGE } from "@/constants/uploads";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type PhotoSize } from "@/models/photos/PhotoSize";
import { type PhotoView } from "@/models/photos/PhotoView";
import { clamp } from "@/utils/math/clamp";

/** The shape of the crop frame: the photograph's own, kept between portrait and landscape limits. */
export const getFrameAspect = ({ width, height }: PhotoSize) =>
  clamp(width / height, CROP_MIN_ASPECT, CROP_MAX_ASPECT);

/** The size of a photograph once it has been turned a number of quarter turns. */
export const getTurnedSize = (photo: PhotoSize, turns: number): PhotoSize =>
  turns % 2 === 0 ? photo : { width: photo.height, height: photo.width };

/** The shape the crop takes: the `frameAspect` when there is a frame, else the turned photograph's own. */
export const getCropAspect = (turned: PhotoSize, frameAspect?: number) =>
  frameAspect ?? getFrameAspect(turned);

const getFullRegion = (photo: PhotoSize, aspect: number): PhotoSize =>
  photo.width / photo.height > aspect
    ? { width: photo.height * aspect, height: photo.height }
    : { width: photo.width, height: photo.width / aspect };

/**
 * The most the crop can zoom in. The kept part never gets a shorter side than the server accepts,
 * so a crop can always be uploaded.
 */
export const getMaxZoom = (photo: PhotoSize, aspect: number) => {
  const { width, height } = getFullRegion(photo, aspect);

  return Math.max(1, Math.min(width, height) / MIN_SHORT_EDGE);
};

/** The size, in photograph pixels, of the part that is kept at a zoom. */
export const getRegion = (photo: PhotoSize, aspect: number, zoom: number): PhotoSize => {
  const full = getFullRegion(photo, aspect);

  return { width: full.width / zoom, height: full.height / zoom };
};

/** Keeps a crop within the allowed zoom and inside the photograph. */
export const clampCrop = (photo: PhotoSize, aspect: number, crop: PhotoCrop): PhotoCrop => {
  const zoom = clamp(crop.zoom, 1, getMaxZoom(photo, aspect));
  const region = getRegion(photo, aspect, zoom);

  return {
    ...crop,
    zoom,
    x: clamp(crop.x, 0, photo.width - region.width),
    y: clamp(crop.y, 0, photo.height - region.height)
  };
};

/**
 * The whole frame, centred, which keeps as much of the photograph as the frame allows. `photo` is
 * the size after the `turns` quarter turns.
 */
export const getInitialCrop = (photo: PhotoSize, aspect: number, turns = 0): PhotoCrop => {
  const region = getRegion(photo, aspect, 1);

  return {
    turns,
    zoom: 1,
    x: (photo.width - region.width) / 2,
    y: (photo.height - region.height) / 2
  };
};

/**
 * Turns the photograph a quarter turn clockwise and starts the crop again from the whole frame.
 * `photo` is the size before any turning.
 */
export const turnCrop = (
  photo: PhotoSize,
  frameAspect: number | undefined,
  crop: PhotoCrop
): PhotoCrop => {
  const turns = (crop.turns + 1) % QUARTER_TURNS;
  const turned = getTurnedSize(photo, turns);

  return getInitialCrop(turned, getCropAspect(turned, frameAspect), turns);
};

/** Changes the zoom around the middle of what is currently kept. */
export const zoomCrop = (photo: PhotoSize, aspect: number, crop: PhotoCrop, zoom: number) => {
  const before = getRegion(photo, aspect, crop.zoom);
  const next = clampCrop(photo, aspect, { ...crop, zoom });
  const after = getRegion(photo, aspect, next.zoom);

  return clampCrop(photo, aspect, {
    ...crop,
    zoom: next.zoom,
    x: crop.x + (before.width - after.width) / 2,
    y: crop.y + (before.height - after.height) / 2
  });
};

/** Moves the kept part by a distance in photograph pixels. */
export const panCrop = (
  photo: PhotoSize,
  aspect: number,
  crop: PhotoCrop,
  dx: number,
  dy: number
) => clampCrop(photo, aspect, { ...crop, x: crop.x + dx, y: crop.y + dy });

/**
 * How far the kept part is along an axis, from 0 (start) to 1 (end), or null when it cannot
 * move along that axis.
 */
export const getPosition = (offset: number, photoLength: number, regionLength: number) => {
  const slack = photoLength - regionLength;

  return slack > 0.5 ? offset / slack : null;
};

const getFrameOrigin = (photo: PhotoSize, aspect: number) => {
  const full = getRegion(photo, aspect, 1);

  return { full, left: (photo.width - full.width) / 2, top: (photo.height - full.height) / 2 };
};

/**
 * Describes a crop of a photograph as a view: the same part, but measured against the frame
 * instead of in photograph pixels, so it can be applied to the photograph at any size. `photo` is
 * the size before any turning.
 */
export const cropToView = (
  photo: PhotoSize,
  frameAspect: number | undefined,
  crop: PhotoCrop
): PhotoView => {
  const turned = getTurnedSize(photo, crop.turns);
  const aspect = getCropAspect(turned, frameAspect);
  const { full, left, top } = getFrameOrigin(turned, aspect);
  const region = getRegion(turned, aspect, crop.zoom);

  return {
    turns: crop.turns,
    zoom: crop.zoom,
    x: (crop.x + region.width / 2 - left) / full.width,
    y: (crop.y + region.height / 2 - top) / full.height
  };
};

/** The crop that shows a view, so a saved view can be changed with the cropper. */
export const viewToCrop = (
  photo: PhotoSize,
  frameAspect: number | undefined,
  view: PhotoView
): PhotoCrop => {
  const turned = getTurnedSize(photo, view.turns);
  const aspect = getCropAspect(turned, frameAspect);
  const { full, left, top } = getFrameOrigin(turned, aspect);
  const region = getRegion(turned, aspect, view.zoom);

  return clampCrop(turned, aspect, {
    turns: view.turns,
    zoom: view.zoom,
    x: left + view.x * full.width - region.width / 2,
    y: top + view.y * full.height - region.height / 2
  });
};
