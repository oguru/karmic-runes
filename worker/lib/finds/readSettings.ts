import { type ModerationMode } from "@/models/settings/ModerationMode";

export type FindSettings = {
  submissions_enabled: number;
  moderation_mode: ModerationMode;
  limit_ip_hour: number;
  limit_ip_day: number;
  limit_stone_day: number;
  limit_global_day: number;
  limit_pending: number;
  limit_transformations_month: number;
  storage_cap_bytes: number;
};

/**
 * The admin's settings, or `null` when they cannot be read, so the caller refuses rather than
 * guessing.
 */
export const readSettings = async (db: D1Database): Promise<FindSettings | null> => {
  try {
    return await db
      .prepare(
        `SELECT submissions_enabled, moderation_mode, limit_ip_hour, limit_ip_day, limit_stone_day,
           limit_global_day, limit_pending, limit_transformations_month, storage_cap_bytes
         FROM settings WHERE id = 1`
      )
      .first<FindSettings>();
  } catch {
    return null;
  }
};
