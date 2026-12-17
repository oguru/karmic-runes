import { type HomeData } from "@/models/api/HomeData";

import { STONES_PAGE_SIZE, toApiPage } from "./paging";
import { listPublishedStones, listWayStones } from "./publicQueries";
import { readHomeOrder } from "./readHomeOrder";

/**
 * Everything the home page needs, for both the inlined page data and `GET /api/home`.
 */
export const getHomeData = async (db: D1Database): Promise<HomeData> => {
  const homeOrder = await readHomeOrder(db);
  const [wayStones, stones] = await Promise.all([
    listWayStones(db, homeOrder),
    listPublishedStones(db, { before: null, limit: STONES_PAGE_SIZE })
  ]);

  return { wayStones, stones: toApiPage(stones, String) };
};
