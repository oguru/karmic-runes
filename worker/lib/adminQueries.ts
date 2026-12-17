import { type AdminStone } from "@/models/stones/AdminStone";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

import { deleteOwnerPhotos } from "./adminImageQueries";
import { type StoneUpdate } from "./adminInput";
import { nowInSeconds } from "./nowInSeconds";
import { ADMIN_SOURCE, getStone } from "./stoneReads";

type RequirementRow = { no_name: 0 | 1; no_portrait: 0 | 1; no_release_place: 0 | 1 };

export const stoneExists = async (db: D1Database, id: number): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM stones WHERE id = ?").bind(id).first()) !== null;

/**
 * A new draft. It has an internal id only: the public number is given on first publishing, so
 * drafts that are never published or are deleted leave no gap in the numbers.
 */
export const createDraftStone = async (db: D1Database): Promise<number> => {
  const now = nowInSeconds();
  const { meta } = await db
    .prepare(
      `INSERT INTO stones (lore, traits, visibility, featured, created_at, updated_at)
       VALUES ('', '[]', 'draft', 0, ?, ?)`
    )
    .bind(now, now)
    .run();

  return meta.last_row_id;
};

/**
 * What a rune still lacks before it can be published: a name, an approved portrait and an approved
 * release chapter that names a place.
 */
export const findMissingPublishRequirements = async (
  db: D1Database,
  id: number
): Promise<PublishRequirement[]> => {
  const row = await db
    .prepare(
      `SELECT
         (s.name IS NULL) AS no_name,
         NOT EXISTS (
           SELECT 1 FROM images WHERE stone_id = s.id AND role = 'portrait' AND status = 'approved'
         ) AS no_portrait,
         NOT EXISTS (
           SELECT 1 FROM events
           WHERE stone_id = s.id AND type = 'released' AND status = 'approved' AND place IS NOT NULL
         ) AS no_release_place
       FROM stones s WHERE s.id = ?`
    )
    .bind(id)
    .first<RequirementRow>();

  if (!row) return [];

  return [
    ...(row.no_name ? (["name"] as const) : []),
    ...(row.no_portrait ? (["portrait"] as const) : []),
    ...(row.no_release_place ? (["release_place"] as const) : [])
  ];
};

/**
 * One rune of any visibility with its portraits, or `null` for an id never issued.
 */
export const getAdminStone = async (db: D1Database, id: number): Promise<AdminStone | null> => {
  const [stone, missingForPublishing] = await Promise.all([
    getStone<StoneVisibility>(db, ADMIN_SOURCE, id),
    findMissingPublishRequirements(db, id)
  ]);

  return stone && { ...stone, missingForPublishing };
};

export const updateStone = async (db: D1Database, id: number, fields: StoneUpdate) => {
  await db
    .prepare(
      `UPDATE stones
       SET name = ?, tagline = ?, lore = ?, painted_on = ?, traits = ?, karmic_power = ?, featured = ?,
           pebble = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      fields.name,
      fields.tagline,
      fields.lore,
      fields.paintedOn,
      JSON.stringify(fields.traits),
      fields.startingKarmicPower,
      fields.featured ? 1 : 0,
      fields.pebble,
      nowInSeconds(),
      id
    )
    .run();
};

/**
 * Deletes a rune with its chapters and photographs: stored bytes first, then reports,
 * photographs, chapters and the rune in one batch. Callers only pass runes that were never published.
 */
export const deleteStone = async (db: D1Database, photos: KVNamespace, id: number) => {
  await deleteOwnerPhotos(db, photos, "stone", id);
  await db.batch([
    db
      .prepare(
        `DELETE FROM reports
         WHERE event_id IN (SELECT id FROM events WHERE stone_id = ?1)
            OR image_id IN (SELECT id FROM images WHERE stone_id = ?1)`
      )
      .bind(id),
    db.prepare("DELETE FROM images WHERE stone_id = ?").bind(id),
    db.prepare("DELETE FROM events WHERE stone_id = ?").bind(id),
    db.prepare("DELETE FROM stones WHERE id = ?").bind(id)
  ]);
};

export const getVisibility = async (db: D1Database, id: number) =>
  (
    await db
      .prepare("SELECT visibility FROM stones WHERE id = ?")
      .bind(id)
      .first<{ visibility: StoneVisibility }>()
  )?.visibility ?? null;

/**
 * Whether the rune has been given its public number, which happens the first time it is published
 * and is never undone.
 */
export const hasPublicNumber = async (db: D1Database, id: number): Promise<boolean> =>
  (await db
    .prepare("SELECT 1 AS found FROM stones WHERE id = ? AND number IS NOT NULL")
    .bind(id)
    .first()) !== null;

/**
 * Changes visibility. A rune published for the first time takes the next public number in the same
 * statement, so numbers are issued one after another with no gap.
 */
export const setVisibility = async (db: D1Database, id: number, visibility: StoneVisibility) => {
  await db
    .prepare(
      `UPDATE stones
       SET visibility = ?1, updated_at = ?2,
           number = CASE WHEN ?1 = 'published'
             THEN COALESCE(number, (SELECT COALESCE(MAX(number), 0) + 1 FROM stones))
             ELSE number END
       WHERE id = ?3`
    )
    .bind(visibility, nowInSeconds(), id)
    .run();
};
