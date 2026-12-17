import { type AdminSettings } from "@/models/settings/AdminSettings";

import { type SettingsUpdate } from "./adminInput";
import { readSettings } from "./finds/readSettings";
import { readHomeOrder } from "./readHomeOrder";

/**
 * The settings row as the admin API shows it, or `null` when it cannot be read.
 */
export const getAdminSettings = async (db: D1Database): Promise<AdminSettings | null> => {
  const [settings, homeOrder] = await Promise.all([readSettings(db), readHomeOrder(db)]);

  if (!settings) return null;

  return {
    submissionsEnabled: settings.submissions_enabled === 1,
    moderationMode: settings.moderation_mode,
    homeOrder,
    limitIpHour: settings.limit_ip_hour,
    limitIpDay: settings.limit_ip_day,
    limitStoneDay: settings.limit_stone_day,
    limitGlobalDay: settings.limit_global_day,
    limitPending: settings.limit_pending,
    limitTransformationsMonth: settings.limit_transformations_month,
    storageCapBytes: settings.storage_cap_bytes
  };
};

export const updateSettings = async (db: D1Database, settings: SettingsUpdate) => {
  await db
    .prepare(
      `UPDATE settings SET submissions_enabled = ?1, moderation_mode = ?2, limit_ip_hour = ?3,
         limit_ip_day = ?4, limit_stone_day = ?5, limit_global_day = ?6, limit_pending = ?7,
         limit_transformations_month = ?8, storage_cap_bytes = ?9, home_order = ?10
       WHERE id = 1`
    )
    .bind(
      settings.submissionsEnabled ? 1 : 0,
      settings.moderationMode,
      settings.limitIpHour,
      settings.limitIpDay,
      settings.limitStoneDay,
      settings.limitGlobalDay,
      settings.limitPending,
      settings.limitTransformationsMonth,
      settings.storageCapBytes,
      settings.homeOrder
    )
    .run();
};
