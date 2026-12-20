import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { createRandomToken } from "@/utils/crypto/randomToken";

import { nowInSeconds } from "../nowInSeconds";

const TOKEN_BYTES = 16;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{22}$/;

/** Someone who asked to hear when a rune is found: where to write, and the key to their unsubscribe link. */
export type Watcher = { email: string; token: string };

/**
 * Everyone watching a rune except `email`, the address of the finder whose find is being
 * announced, who needs no telling. Oldest first.
 */
export const listWatchersExcept = async (
  db: D1Database,
  stoneId: number,
  email: string | null
): Promise<Watcher[]> => {
  const { results } = await db
    .prepare("SELECT email, token FROM watchers WHERE stone_id = ? AND email IS NOT ? ORDER BY id")
    .bind(stoneId, email)
    .all<Watcher>();

  return results;
};

/**
 * Makes the address a finder left with an approved find a watcher of that rune, so they hear about
 * the next find, and forgets the address from the find itself, which no longer needs it. An address
 * that already watches the rune keeps its unsubscribe link.
 */
export const watchAsFinder = (
  db: D1Database,
  { eventId, stoneId, email }: { eventId: number; stoneId: number; email: string }
) =>
  db.batch([
    db
      .prepare(
        `INSERT INTO watchers (stone_id, email, token, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (stone_id, email) DO NOTHING`
      )
      .bind(stoneId, email, createRandomToken(TOKEN_BYTES), nowInSeconds()),
    db.prepare("UPDATE events SET notify_email = NULL WHERE id = ?").bind(eventId)
  ]);

/**
 * Stops the emails the unsubscribe link with this token stands for, and returns the rune they were
 * about. A token that matches nothing, because it was never issued or has already been used,
 * returns `null`.
 */
export const removeWatcher = async (
  db: D1Database,
  token: string
): Promise<Pick<PublicStoneSummary, "id" | "name"> | null> => {
  if (!TOKEN_PATTERN.test(token)) return null;

  const [watched] = await db.batch<Pick<PublicStoneSummary, "id" | "name">>([
    db
      .prepare(
        `SELECT s.number AS id, s.name FROM watchers w
         JOIN stones s ON s.id = w.stone_id WHERE w.token = ?`
      )
      .bind(token),
    db.prepare("DELETE FROM watchers WHERE token = ?").bind(token)
  ]);

  return watched.results[0] ?? null;
};
