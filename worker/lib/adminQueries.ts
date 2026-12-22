import { RUNE_NUMBER_LOOKAHEAD } from "@/constants/stones";
import { type AdminStone } from "@/models/stones/AdminStone";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

import { deleteOwnerPhotos } from "./adminImageQueries";
import { type StoneUpdate } from "./adminInput";
import { nowInSeconds } from "./nowInSeconds";
import { ADMIN_SOURCE, getStone } from "./stoneReads";

type RequirementRow = {
  no_number: 0 | 1;
  no_name: 0 | 1;
  no_portrait: 0 | 1;
  no_release_place: 0 | 1;
};

export const stoneExists = async (db: D1Database, id: number): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM stones WHERE id = ?").bind(id).first()) !== null;

/**
 * Whether a published or archived rune has this number. A draft's chosen number does not count: it
 * is only taken when the draft is published.
 */
export const isNumberLive = async (db: D1Database, runeNumber: number): Promise<boolean> =>
  (await db
    .prepare(
      `SELECT 1 AS found FROM stones
       WHERE number = ? AND visibility IN ('published', 'archived')`
    )
    .bind(runeNumber)
    .first()) !== null;

/**
 * The numbers no published or archived rune has, from 1 up to `RUNE_NUMBER_LOOKAHEAD` beyond the
 * highest number any rune has chosen. Drafts do not hold their numbers, so several may choose the
 * same one.
 */
export const listFreeRuneNumbers = async (db: D1Database): Promise<number[]> => {
  const { results } = await db
    .prepare(
      `WITH RECURSIVE candidates (number) AS (
         SELECT 1
         UNION ALL
         SELECT number + 1 FROM candidates
         WHERE number < (SELECT COALESCE(MAX(number), 0) + ? FROM stones)
       )
       SELECT number FROM candidates
       WHERE number NOT IN (
         SELECT number FROM stones
         WHERE number IS NOT NULL AND visibility IN ('published', 'archived')
       )
       ORDER BY number`
    )
    .bind(RUNE_NUMBER_LOOKAHEAD)
    .all<{ number: number }>();

  return results.map(({ number }) => number);
};

/**
 * A new draft with its internal id, and the number it takes when published if one is chosen.
 */
export const createDraftStone = async (
  db: D1Database,
  runeNumber: number | null
): Promise<number> => {
  const now = nowInSeconds();
  const { meta } = await db
    .prepare(
      `INSERT INTO stones (number, lore, traits, visibility, featured, created_at, updated_at)
       VALUES (?, '', '[]', 'draft', 0, ?, ?)`
    )
    .bind(runeNumber, now, now)
    .run();

  return meta.last_row_id;
};

/**
 * What a rune still lacks before it can be published: a number, a name, an approved portrait and an
 * approved release chapter that names a place.
 */
export const findMissingPublishRequirements = async (
  db: D1Database,
  id: number
): Promise<PublishRequirement[]> => {
  const row = await db
    .prepare(
      `SELECT
         (s.number IS NULL) AS no_number,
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
    ...(row.no_number ? (["number"] as const) : []),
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
       SET number = CASE WHEN visibility = 'draft' THEN ? ELSE number END,
           name = ?, tagline = ?, lore = ?, painted_on = ?, traits = ?, karmic_power = ?, featured = ?,
           pebble = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      fields.number,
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
 * Deletes a rune of any visibility with its chapters, photographs and watchers: stored bytes first,
 * then reports, photographs, chapters, watchers and the rune in one batch. A published rune's number
 * is free to be chosen again afterwards.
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
    db.prepare("DELETE FROM watchers WHERE stone_id = ?").bind(id),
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
 * Changes visibility. Publishing takes the rune's chosen number for good, and in the same batch
 * every other rune that had chosen it loses that choice. An unpublished rune keeps its number as a
 * choice, which anything published meanwhile may take from it.
 */
export const setVisibility = async (db: D1Database, id: number, visibility: StoneVisibility) => {
  const releaseChoices = db
    .prepare(
      `UPDATE stones SET number = NULL
       WHERE id <> ?1 AND visibility = 'draft'
         AND number = (SELECT number FROM stones WHERE id = ?1)`
    )
    .bind(id);
  const change = db
    .prepare("UPDATE stones SET visibility = ?, updated_at = ? WHERE id = ?")
    .bind(visibility, nowInSeconds(), id);

  await db.batch(visibility === "published" ? [releaseChoices, change] : [change]);
};
