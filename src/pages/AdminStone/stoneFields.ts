import { type AdminStone } from "@/models/stones/AdminStone";
import { type AdminStoneFields } from "@/models/stones/AdminStoneFields";

export const toStoneFields = (stone: AdminStone): AdminStoneFields => ({
  number: stone.number,
  name: stone.name ?? "",
  tagline: stone.tagline ?? "",
  lore: stone.lore,
  paintedOn: stone.paintedOn ?? "",
  traits: stone.traits,
  startingKarmicPower: String(stone.startingKarmicPower),
  featured: stone.featured,
  pebble: stone.pebble
});
