import {
  MAX_PURGED_PHOTOGRAPHS_PER_RUN,
  PROCESSING_GRACE_SECONDS,
  REJECTED_RETENTION_SECONDS
} from "@/constants/retention";

import { deletePhoto } from "../lib/photos/photoStorage";

type Cutoffs = { processingBefore: number; rejectedBefore: number };

type PurgeEnv = Pick<Env, "DB" | "PHOTOS">;

const listPhotographIds = async (db: D1Database, cutoffs: Cutoffs) => {
  const { results } = await db
    .prepare(
      `SELECT id FROM images
       WHERE (status = 'processing' AND created_at < ?1) OR (status = 'rejected' AND moderated_at < ?2)
       ORDER BY created_at LIMIT ?3`
    )
    .bind(cutoffs.processingBefore, cutoffs.rejectedBefore, MAX_PURGED_PHOTOGRAPHS_PER_RUN)
    .all<{ id: string }>();

  return results.map((row) => row.id);
};

/**
 * Chapters due for removal that no photograph outside `removedImageIds` still belongs to, so a
 * chapter goes in the same run as its last photograph.
 */
const listChapterIds = async (db: D1Database, cutoffs: Cutoffs, removedImageIds: string[]) => {
  const { results } = await db
    .prepare(
      `SELECT e.id FROM events e
       WHERE ((e.status = 'processing' AND e.created_at < ?1) OR (e.status = 'rejected' AND e.moderated_at < ?2))
         AND NOT EXISTS (
           SELECT 1 FROM images i
           WHERE i.event_id = e.id AND i.id NOT IN (SELECT value FROM json_each(?3)))
       ORDER BY e.id LIMIT ?4`
    )
    .bind(
      cutoffs.processingBefore,
      cutoffs.rejectedBefore,
      JSON.stringify(removedImageIds),
      MAX_PURGED_PHOTOGRAPHS_PER_RUN
    )
    .all<{ id: number }>();

  return results.map((row) => row.id);
};

/**
 * Deletes the stored bytes, then the rows of the photographs whose bytes went. A photograph whose
 * bytes could not be deleted keeps its row and is retried by the next run. Returns the ids removed.
 */
const removePhotographs = async ({ DB, PHOTOS }: PurgeEnv, ids: string[]) => {
  const outcomes = await Promise.allSettled(ids.map((id) => deletePhoto(PHOTOS, id)));
  const removedIds = ids.filter((_, index) => outcomes[index]?.status === "fulfilled");

  if (removedIds.length === 0) return removedIds;

  const idsJson = JSON.stringify(removedIds);

  await DB.batch([
    DB.prepare("DELETE FROM reports WHERE image_id IN (SELECT value FROM json_each(?1))").bind(
      idsJson
    ),
    DB.prepare("DELETE FROM images WHERE id IN (SELECT value FROM json_each(?1))").bind(idsJson)
  ]);

  return removedIds;
};

const removeChapters = async (db: D1Database, ids: number[]) => {
  if (ids.length === 0) return;

  const idsJson = JSON.stringify(ids);

  await db.batch([
    db
      .prepare("DELETE FROM reports WHERE event_id IN (SELECT value FROM json_each(?1))")
      .bind(idsJson),
    db.prepare("DELETE FROM events WHERE id IN (SELECT value FROM json_each(?1))").bind(idsJson)
  ]);
};

/**
 * Removes photographs and chapters that are still `processing` after the grace period or have
 * been `rejected` for the retention period, never anything `pending` or `approved`. A dry run only
 * counts what it would remove.
 */
export const purgeEntries = async (env: PurgeEnv, now: number, dryRun: boolean) => {
  const cutoffs = {
    processingBefore: now - PROCESSING_GRACE_SECONDS,
    rejectedBefore: now - REJECTED_RETENTION_SECONDS
  };
  const photographIds = await listPhotographIds(env.DB, cutoffs);
  const removedIds = dryRun ? photographIds : await removePhotographs(env, photographIds);
  const chapterIds = await listChapterIds(env.DB, cutoffs, removedIds);

  if (!dryRun) await removeChapters(env.DB, chapterIds);

  return { photographs: removedIds.length, chapters: chapterIds.length };
};
