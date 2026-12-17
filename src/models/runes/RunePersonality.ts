import { type PebbleShape } from "@/models/ui/PebbleShape";

/** How a rune sits on the page: which pebble outline frames its photograph and how far it leans. */
export type RunePersonality = {
  pebble: PebbleShape;
  tilt: -2 | -1 | 0 | 1 | 2;
};
