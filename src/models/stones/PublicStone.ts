import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { type Trait } from "@/models/stones/Trait";

export type PublicStone = PublicStoneSummary & {
  lore: string;
  paintedOn: string | null;
  traits: Trait[];
  startingKarmicPower: number;
  karmicPower: number;
  visibility: "published" | "archived";
};
