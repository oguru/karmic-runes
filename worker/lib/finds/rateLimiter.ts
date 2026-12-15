import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from "@/constants/time";

export type LimitWindow = { start: number; end: number };

export const FINDS_TODAY_BUCKET = "global:day";

export const TRANSFORMATIONS_BUCKET = "transformations:month";

export type Bucket = { bucket: string; window: LimitWindow; limit: number; cost?: number };

const fixedWindow = (now: number, length: number): LimitWindow => {
  const start = Math.floor(now / length) * length;

  return { start, end: start + length };
};

export const hourWindow = (now: number) => fixedWindow(now, SECONDS_PER_HOUR);

export const dayWindow = (now: number) => fixedWindow(now, SECONDS_PER_DAY);

export const monthWindow = (now: number): LimitWindow => {
  const date = new Date(now * 1000);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  return {
    start: Date.UTC(year, month, 1) / 1000,
    end: Date.UTC(year, month + 1, 1) / 1000
  };
};

/**
 * Spends `cost` from a counter for one window in a single atomic statement, so concurrent
 * requests cannot overshoot `limit`. Returns whether it was allowed. The row expires with its
 * window and is removed by the cleanup cron.
 */
export const takeFromBucket = async (
  db: D1Database,
  { bucket, window, limit, cost = 1 }: Bucket
): Promise<boolean> => {
  if (cost > limit) return false;

  const taken = await db
    .prepare(
      `INSERT INTO rate_limits (bucket, window_start, expires_at, count)
       VALUES (?1, ?2, ?3, ?5)
       ON CONFLICT (bucket, window_start) DO UPDATE SET count = count + ?5 WHERE count + ?5 <= ?4
       RETURNING count`
    )
    .bind(bucket, window.start, window.end, limit, cost)
    .first<{ count: number }>();

  return taken !== null;
};
