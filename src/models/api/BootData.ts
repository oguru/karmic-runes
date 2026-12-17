import { type ApiPage } from "@/models/api/ApiPage";
import { type HomeData } from "@/models/api/HomeData";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type PublicStone } from "@/models/stones/PublicStone";

/**
 * The page data the Worker inlines into the HTML so the first paint needs no fetch.
 */
export type BootData =
  | { type: "home"; home: HomeData }
  | { type: "stone"; stone: PublicStone; events: ApiPage<PublicEvent> }
  | { type: "find"; stone: PublicStone }
  | { type: "notFound" };
