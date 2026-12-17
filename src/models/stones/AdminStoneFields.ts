import { type Trait } from "@/models/stones/Trait";
import { type PebbleShape } from "@/models/ui/PebbleShape";

/**
 * The editable fields of a rune as the editor holds them: text fields are empty strings when
 * nothing is set, and the server turns those into nothing. A null `pebble` leaves the frame shape
 * to be worked out from the rune's number.
 */
export type AdminStoneFields = {
  name: string;
  tagline: string;
  lore: string;
  paintedOn: string;
  traits: Trait[];
  featured: boolean;
  pebble: PebbleShape | null;
};
