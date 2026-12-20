import { type PebbleShape } from "@/models/ui/PebbleShape";

/**
 * The frame a photograph is shown in: the outline it is cut to and the proportions (width over
 * height) it is cropped to. Without an `aspect` the photograph keeps its own shape.
 */
export type PhotoFrame = { aspect?: number; pebble: PebbleShape };
