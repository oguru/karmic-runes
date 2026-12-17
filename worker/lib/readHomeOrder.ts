import { DEFAULT_HOME_ORDER } from "@/constants/settings";
import { type HomeOrder } from "@/models/settings/HomeOrder";

/**
 * How the admin wants the home page's first runes chosen. An unreadable setting never stops the
 * home page, so it falls back to the default.
 */
export const readHomeOrder = async (db: D1Database): Promise<HomeOrder> => {
  try {
    const row = await db
      .prepare("SELECT home_order FROM settings WHERE id = 1")
      .first<{ home_order: HomeOrder }>();

    return row?.home_order ?? DEFAULT_HOME_ORDER;
  } catch {
    return DEFAULT_HOME_ORDER;
  }
};
