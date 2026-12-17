import { type PebbleShape } from "@/models/ui/PebbleShape";

/** The frame a photograph is shown in: the proportions it is cropped to and the outline it is cut to. */
export type PhotoFrame = { aspect: number; pebble: PebbleShape };
