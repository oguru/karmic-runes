import { DEFAULT_PHOTO_VIEW, MAX_PHOTO_ZOOM, QUARTER_TURNS } from "@/constants/photoView";
import { type PhotoView } from "@/models/photos/PhotoView";
import { clamp } from "@/utils/math/clamp";

const SAME_VIEW_TOLERANCE = 0.001;

/**
 * Brings a view within what can be shown: whole quarter turns, a zoom the photograph supports and
 * a centre that keeps the zoomed part inside the frame, so no empty corner is ever uncovered.
 */
export const clampPhotoView = ({ turns, zoom, x, y }: PhotoView): PhotoView => {
  const clampedZoom = clamp(zoom, 1, MAX_PHOTO_ZOOM);
  const margin = 0.5 / clampedZoom;

  return {
    turns: ((Math.round(turns) % QUARTER_TURNS) + QUARTER_TURNS) % QUARTER_TURNS,
    zoom: clampedZoom,
    x: clamp(x, margin, 1 - margin),
    y: clamp(y, margin, 1 - margin)
  };
};

/** Whether two views frame a photograph the same way, ignoring rounding. */
export const isSamePhotoView = (first: PhotoView, second: PhotoView) =>
  first.turns === second.turns &&
  Math.abs(first.zoom - second.zoom) < SAME_VIEW_TOLERANCE &&
  Math.abs(first.x - second.x) < SAME_VIEW_TOLERANCE &&
  Math.abs(first.y - second.y) < SAME_VIEW_TOLERANCE;

/** Whether a view shows the whole photograph the way it was stored. */
export const isDefaultPhotoView = (view: PhotoView) =>
  isSamePhotoView(clampPhotoView(view), DEFAULT_PHOTO_VIEW);
