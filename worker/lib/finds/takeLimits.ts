import { type FindRefusalCode, FindRefusedError } from "./findRefusals";
import { type Bucket, takeFromBucket } from "./rateLimiter";

/**
 * Takes one from each limit in order and stops at the first that is used up, refusing with
 * `refusal` and when that limit's window ends.
 */
export const takeLimits = async (
  db: D1Database,
  limits: Bucket[],
  { refusal, now }: { refusal: FindRefusalCode; now: number }
) => {
  for (const limit of limits) {
    if (!(await takeFromBucket(db, limit))) {
      throw new FindRefusedError(refusal, limit.window.end - now);
    }
  }
};
