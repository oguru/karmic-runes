import { PORTRAIT_ASPECT } from "@/constants/stones";
import { CROP_MAX_ASPECT } from "@/constants/uploads";
import { type PebbleShape } from "@/models/ui/PebbleShape";

/** The frame outlines a photograph can be cut to, matching the `--shape-pebble-N` tokens. */
export const PEBBLE_SHAPES: PebbleShape[] = [1, 2, 3, 4, 5, 6];

/** The proportions (width over height) a portrait is cropped to for each frame shape. */
export const PEBBLE_ASPECTS: Record<PebbleShape, number> = {
  1: PORTRAIT_ASPECT,
  2: PORTRAIT_ASPECT,
  3: PORTRAIT_ASPECT,
  4: PORTRAIT_ASPECT,
  5: PORTRAIT_ASPECT,
  6: CROP_MAX_ASPECT
};

/** The frame shapes a rune is given when none is chosen: only those cut to the usual square portrait. */
export const AUTOMATIC_PEBBLE_SHAPES = PEBBLE_SHAPES.filter(
  (shape) => PEBBLE_ASPECTS[shape] === PORTRAIT_ASPECT
);
