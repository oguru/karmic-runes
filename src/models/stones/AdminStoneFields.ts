import { type Trait } from "@/models/stones/Trait";
import { type PebbleShape } from "@/models/ui/PebbleShape";

/**
 * The editable fields of a rune as the editor holds them: text fields are empty strings when
 * nothing is set, and the server turns those into nothing. A null `pebble` leaves the frame shape
 * to be worked out from the rune's number. The starting karmic power is typed as text like the
 * other inputs. A draft's `number` is the one it takes when published; a published rune's cannot
 * be changed.
 */
export type AdminStoneFields = {
  number: number | null;
  name: string;
  tagline: string;
  lore: string;
  paintedOn: string;
  traits: Trait[];
  startingKarmicPower: string;
  featured: boolean;
  pebble: PebbleShape | null;
};
