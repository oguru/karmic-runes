import { type Trait } from "@/models/stones/Trait";

/**
 * The editable fields of a rune as the editor holds them: text fields are empty strings when
 * nothing is set, and the server turns those into nothing.
 */
export type AdminStoneFields = {
  name: string;
  tagline: string;
  lore: string;
  paintedOn: string;
  element: string;
  rarity: string;
  traits: Trait[];
  featured: boolean;
};
