import { TURNSTILE_TOKEN_HEADER } from "@/constants/turnstile";
import { sha256Hex } from "@/utils/crypto/sha256Hex";

import { FindRefusedError } from "./findRefusals";
import { dayWindow, takeFromBucket } from "./rateLimiter";

/**
 * The Turnstile token a request carries. Throws `FindRefusedError` when there is none.
 */
export const readTurnstileToken = (request: Request) => {
  const token = request.headers.get(TURNSTILE_TOKEN_HEADER)?.trim();

  if (!token) throw new FindRefusedError("verification_failed");

  return token;
};

/**
 * Lets a Turnstile token be used once, because Cloudflare's own duplicate check is only eventually
 * consistent. Throws `FindRefusedError` when it has been used before.
 */
export const spendTurnstileToken = async (db: D1Database, token: string, now: number) => {
  const spent = await takeFromBucket(db, {
    bucket: `ts:${await sha256Hex(token)}`,
    window: dayWindow(now),
    limit: 1
  });

  if (!spent) throw new FindRefusedError("verification_failed");
};
