import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

/** What the home page shows: the runes on the hero's trail and the first page of the grid. */
export type HomeData = {
  wayStones: PublicStoneSummary[];
  stones: ApiPage<PublicStoneSummary>;
};
