import { type QueuedFind } from "@/models/events/QueuedFind";

import { type FindEdit } from "./finds/findInput";
import { nowInSeconds } from "./nowInSeconds";
import { type Page, toPage } from "./paging";
import { type EventRow, groupImages, listImages, toPublicEvent } from "./stoneReads";

export type FindDecision = "approved" | "rejected";

type QueuedFindRow = EventRow & { stone_id: number; stone_name: string | null };

const PENDING_IMAGES =
  "(SELECT id, stone_id, event_id, role, sort_order, alt, width, height FROM images WHERE status = 'pending')";

/**
 * Finds waiting for the admin, oldest first, with their pending photographs. `before` is the
 * number of the last find already listed. `limit` stays at or below 99 because D1 allows 100
 * bound parameters per statement.
 */
export const listPendingFinds = async (
  db: D1Database,
  { before, limit }: { before: number | null; limit: number }
): Promise<Page<QueuedFind, number>> => {
  const { results } = await db
    .prepare(
      `SELECT e.id, e.type, e.occurred_at, e.place, e.outcome, e.left_place, e.body,
         e.stone_id, s.name AS stone_name
       FROM events e JOIN stones s ON s.id = e.stone_id
       WHERE e.status = 'pending' AND e.id > ?
       ORDER BY e.id LIMIT ?`
    )
    .bind(before ?? 0, limit + 1)
    .all<QueuedFindRow>();
  const page = toPage(results, limit, (row) => row.id);
  const imageRows = await listImages(
    db,
    { images: PENDING_IMAGES },
    "journey",
    page.items.map(({ id }) => id)
  );
  const images = groupImages(imageRows, (row) => row.event_id);

  return {
    items: page.items.map((row) => ({
      ...toPublicEvent(row, images.get(row.id) ?? []),
      stoneId: row.stone_id,
      stoneName: row.stone_name
    })),
    next: page.next
  };
};

/**
 * Approves or rejects a pending find together with its pending photographs, stamping both so the
 * purge can count 30 days from a rejection. Returns `false` when the find is not pending.
 */
export const decideFind = async (
  db: D1Database,
  id: number,
  decision: FindDecision
): Promise<boolean> => {
  const now = nowInSeconds();
  const [find] = await db.batch([
    db
      .prepare("UPDATE events SET status = ?, moderated_at = ? WHERE id = ? AND status = 'pending'")
      .bind(decision, now, id),
    db
      .prepare(
        "UPDATE images SET status = ?, moderated_at = ? WHERE event_id = ? AND status = 'pending'"
      )
      .bind(decision, now, id)
  ]);

  return find.meta.changes > 0;
};

/**
 * Replaces the text of a pending find. Cleared text is stored as null, where it was moved to is
 * kept only for a find that was moved, and the note records why when one is given. Returns `false`
 * when the find is not pending.
 */
export const editPendingFind = async (
  db: D1Database,
  id: number,
  { place, leftPlace, comment, note }: FindEdit
): Promise<boolean> => {
  const { meta } = await db
    .prepare(
      `UPDATE events SET place = ?, left_place = CASE WHEN outcome = 'moved' THEN ? END, body = ?,
         moderation_note = COALESCE(?, moderation_note)
       WHERE id = ? AND status = 'pending'`
    )
    .bind(place, leftPlace, comment, note, id)
    .run();

  return meta.changes > 0;
};

/**
 * Rejects one photograph of a pending find and leaves the find as text. Returns `false` when the
 * photograph is not pending or its find is not.
 */
export const rejectPendingPhoto = async (db: D1Database, imageId: string): Promise<boolean> => {
  const { meta } = await db
    .prepare(
      `UPDATE images SET status = 'rejected', moderated_at = ?
       WHERE id = ? AND status = 'pending'
         AND event_id IN (SELECT id FROM events WHERE status = 'pending')`
    )
    .bind(nowInSeconds(), imageId)
    .run();

  return meta.changes > 0;
};
