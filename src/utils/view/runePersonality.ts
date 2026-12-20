import { AUTOMATIC_PEBBLE_SHAPES } from "@/constants/pebbles";
import { type RunePersonality } from "@/models/runes/RunePersonality";
import { type PebbleShape } from "@/models/ui/PebbleShape";

const TILTS: RunePersonality["tilt"][] = [-2, 1, -1, 2, 0, -1, 1];
const HASH_MULTIPLIER = 2654435761;

/**
 * A rune's look on the page, worked out from its number alone so that it is the same on every
 * visit and every device. It invents no data; it only varies the framing. A `chosenPebble` set by
 * the admin replaces the worked-out frame shape, which is never the wide one; the tilt always
 * follows the number.
 */
export const getRunePersonality = (
  runeNumber: number,
  chosenPebble: PebbleShape | null = null
): RunePersonality => {
  const hash = Math.imul(runeNumber + 1, HASH_MULTIPLIER) >>> 0;

  return {
    pebble: chosenPebble ?? AUTOMATIC_PEBBLE_SHAPES[(hash >>> 8) % AUTOMATIC_PEBBLE_SHAPES.length],
    tilt: TILTS[(hash >>> 16) % TILTS.length]
  };
};
