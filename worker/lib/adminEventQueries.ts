import { type EventType } from "@/models/events/EventType";

import { deleteOwnerPhotos } from "./adminImageQueries";
import { type ChapterUpdate } from "./adminInput";
import { nowInSeconds } from "./nowInSeconds";

type ChapterRow = { stone_id: number; type: EventType };

export const getChapter = (db: D1Database, id: number) =>
  db
    .prepare("SELECT stone_id, type FROM events WHERE id = ? AND status = 'approved'")
    .bind(id)
    .first<ChapterRow>();

export const createChapter = async (
  db: D1Database,
  stoneId: number,
  { type, occurredAt, place, body }: ChapterUpdate
): Promise<number> => {
  const now = nowInSeconds();
  const { meta } = await db
    .prepare(
      `INSERT INTO events (stone_id, type, source, status, occurred_at, place, body, created_at, moderated_at)
       VALUES (?, ?, 'admin', 'approved', ?, ?, ?, ?, ?)`
    )
    .bind(stoneId, type, occurredAt, place, body, now, now)
    .run();

  return meta.last_row_id;
};

export const updateChapter = async (
  db: D1Database,
  id: number,
  { occurredAt, place, body }: ChapterUpdate
) => {
  await db
    .prepare("UPDATE events SET occurred_at = ?, place = ?, body = ? WHERE id = ?")
    .bind(occurredAt, place, body, id)
    .run();
};

/**
 * Removes a chapter and its photographs: the stored bytes first, then reports, photographs and the
 * chapter itself in one batch.
 */
export const deleteChapter = async (db: D1Database, photos: KVNamespace, id: number) => {
  await deleteOwnerPhotos(db, photos, "event", id);
  await db.batch([
    db.prepare("DELETE FROM reports WHERE event_id = ?").bind(id),
    db.prepare("DELETE FROM images WHERE event_id = ?").bind(id),
    db.prepare("DELETE FROM events WHERE id = ?").bind(id)
  ]);
};
