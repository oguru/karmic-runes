import { MAX_PHOTOS_PER_CHAPTER } from "@/constants/uploads";
import { type PhotoView } from "@/models/photos/PhotoView";

import { deletePhoto } from "./photos/photoStorage";

type ImageOwner = { stone_id: number; event_id: number | null };

const OWNER_COLUMNS = { stone: "stone_id", event: "event_id" } as const;

/**
 * Finds one photograph of any status, or `null`. Photographs still being processed are not
 * managed, so they count as missing.
 */
export const getImageOwner = (db: D1Database, id: string) =>
  db
    .prepare("SELECT stone_id, event_id FROM images WHERE id = ? AND status <> 'processing'")
    .bind(id)
    .first<ImageOwner>();

export const hasRoomForChapterPhoto = async (db: D1Database, eventId: number) => {
  const row = await db
    .prepare("SELECT COUNT(*) AS total FROM images WHERE event_id = ? AND status <> 'rejected'")
    .bind(eventId)
    .first<{ total: number }>();

  return (row?.total ?? 0) < MAX_PHOTOS_PER_CHAPTER;
};

export const setImageAlt = async (db: D1Database, id: string, alt: string | null) => {
  await db.prepare("UPDATE images SET alt = ? WHERE id = ?").bind(alt, id).run();
};

/** Saves how a photograph is framed when shown. The stored photograph itself is not touched. */
export const setImageView = async (db: D1Database, id: string, view: PhotoView) => {
  await db
    .prepare("UPDATE images SET view_turns = ?, view_zoom = ?, view_x = ?, view_y = ? WHERE id = ?")
    .bind(view.turns, view.zoom, view.x, view.y, id)
    .run();
};

/**
 * Puts the listed photographs in the given order. They must all belong to the same rune or the
 * same chapter, so one owner's order can never move another's.
 */
export const orderImages = async (db: D1Database, ids: string[]): Promise<boolean> => {
  const owners = await Promise.all(ids.map((id) => getImageOwner(db, id)));
  const [first] = owners;

  if (!first || owners.some((owner) => !owner)) return false;

  const sharesOwner = owners.every(
    (owner) => owner?.stone_id === first.stone_id && owner.event_id === first.event_id
  );

  if (!sharesOwner) return false;

  await db.batch(
    ids.map((id, index) =>
      db.prepare("UPDATE images SET sort_order = ? WHERE id = ?").bind(index, id)
    )
  );

  return true;
};

const listImageIds = async (db: D1Database, owner: keyof typeof OWNER_COLUMNS, id: number) => {
  const { results } = await db
    .prepare(`SELECT id FROM images WHERE ${OWNER_COLUMNS[owner]} = ?`)
    .bind(id)
    .all<{ id: string }>();

  return results.map((row) => row.id);
};

/**
 * Deletes the stored bytes of every photograph an owner has. This comes before the rows go, so a
 * failure leaves rows that can be retried rather than bytes nothing refers to.
 */
export const deleteOwnerPhotos = async (
  db: D1Database,
  photos: KVNamespace,
  owner: keyof typeof OWNER_COLUMNS,
  id: number
) => {
  const ids = await listImageIds(db, owner, id);

  await Promise.all(ids.map((imageId) => deletePhoto(photos, imageId)));
};

export const deleteImage = async (db: D1Database, photos: KVNamespace, id: string) => {
  await deletePhoto(photos, id);
  await db.batch([
    db.prepare("DELETE FROM reports WHERE image_id = ?").bind(id),
    db.prepare("DELETE FROM images WHERE id = ?").bind(id)
  ]);
};
