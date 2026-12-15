import { createRandomToken } from "@/utils/crypto/randomToken";

import { nowInSeconds } from "../nowInSeconds";

const ID_BYTES = 16;

type ReserveImageInput = { stoneId: number; eventId: number | null };

export type FinaliseImageInput = {
  id: string;
  status: "pending" | "approved";
  width: number;
  height: number;
  largeBytes: number;
  thumbBytes: number;
  sha256: string;
};

/**
 * Step one of writing a photograph: a `processing` row that nothing public can see, placed after
 * the owner's other photographs. A photograph belonging to a chapter is a `journey` image,
 * otherwise a `portrait`.
 */
export const reserveImage = async (
  db: D1Database,
  { stoneId, eventId }: ReserveImageInput
): Promise<string> => {
  const id = createRandomToken(ID_BYTES);

  await db
    .prepare(
      `INSERT INTO images (id, stone_id, event_id, role, status, sort_order, created_at)
       VALUES (?1, ?2, ?3, ?4, 'processing',
         COALESCE((SELECT MAX(sort_order) + 1 FROM images WHERE stone_id = ?2 AND event_id IS ?3), 0),
         ?5)`
    )
    .bind(id, stoneId, eventId, eventId === null ? "portrait" : "journey", nowInSeconds())
    .run();

  return id;
};

/**
 * Step three: moves the reserved row out of `processing`. Returned unrun so a caller can batch it
 * with the chapter it belongs to.
 */
export const prepareFinaliseImage = (
  db: D1Database,
  { id, status, width, height, largeBytes, thumbBytes, sha256 }: FinaliseImageInput
) =>
  db
    .prepare(
      `UPDATE images
       SET status = ?, width = ?, height = ?, large_bytes = ?, thumb_bytes = ?, sha256 = ?
       WHERE id = ? AND status = 'processing'`
    )
    .bind(status, width, height, largeBytes, thumbBytes, sha256, id);
