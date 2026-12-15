import { MAX_VARIANT_BYTES, TRANSFORMATIONS_PER_PHOTO } from "@/constants/uploads";

import { FindRefusedError } from "./findRefusals";
import { type FindSettings } from "./readSettings";

const WORST_CASE_PHOTO_BYTES = MAX_VARIANT_BYTES * TRANSFORMATIONS_PER_PHOTO;

const countPendingFinds = async (db: D1Database) =>
  (
    await db.prepare("SELECT COUNT(*) AS total FROM events WHERE status = 'pending'").first<{
      total: number;
    }>()
  )?.total ?? 0;

const sumStoredBytes = async (db: D1Database) =>
  (
    await db
      .prepare("SELECT COALESCE(SUM(large_bytes + thumb_bytes), 0) AS total FROM images")
      .first<{ total: number }>()
  )?.total ?? 0;

/**
 * Refuses a find while the unreviewed backlog is at its cap, or while storing one more photograph
 * at its largest could pass the storage cap.
 */
export const assertRoomForFind = async (db: D1Database, settings: FindSettings): Promise<void> => {
  const [pending, stored] = await Promise.all([countPendingFinds(db), sumStoredBytes(db)]);

  if (pending >= settings.limit_pending) throw new FindRefusedError("backlog");

  if (stored + WORST_CASE_PHOTO_BYTES > settings.storage_cap_bytes) {
    throw new FindRefusedError("full");
  }
};
