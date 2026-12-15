import { type AdminUsage } from "@/models/settings/AdminUsage";

import {
  dayWindow,
  FINDS_TODAY_BUCKET,
  monthWindow,
  TRANSFORMATIONS_BUCKET
} from "./finds/rateLimiter";
import { nowInSeconds } from "./nowInSeconds";

const readTotal = async (db: D1Database, sql: string) =>
  (await db.prepare(sql).first<{ total: number }>())?.total ?? 0;

export const countPendingFinds = (db: D1Database) =>
  readTotal(db, "SELECT COUNT(*) AS total FROM events WHERE status = 'pending'");

export const sumStoredBytes = (db: D1Database) =>
  readTotal(db, "SELECT COALESCE(SUM(large_bytes + thumb_bytes), 0) AS total FROM images");

const countOpenReports = (db: D1Database) =>
  readTotal(db, "SELECT COUNT(*) AS total FROM reports WHERE status = 'open'");

const readBucketCount = async (db: D1Database, bucket: string, windowStart: number) =>
  (
    await db
      .prepare("SELECT count AS total FROM rate_limits WHERE bucket = ?1 AND window_start = ?2")
      .bind(bucket, windowStart)
      .first<{ total: number }>()
  )?.total ?? 0;

/**
 * The counters the admin watches against the limits: storage and the review backlog from the
 * tables, finds today and transformations this month from the limiter's rows for the current
 * window.
 */
export const readUsage = async (db: D1Database): Promise<AdminUsage> => {
  const now = nowInSeconds();
  const [storageBytes, pendingFinds, openReports, findsToday, transformationsThisMonth] =
    await Promise.all([
      sumStoredBytes(db),
      countPendingFinds(db),
      countOpenReports(db),
      readBucketCount(db, FINDS_TODAY_BUCKET, dayWindow(now).start),
      readBucketCount(db, TRANSFORMATIONS_BUCKET, monthWindow(now).start)
    ]);

  return { storageBytes, pendingFinds, openReports, findsToday, transformationsThisMonth };
};
