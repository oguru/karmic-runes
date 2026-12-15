const ID_BYTES = 16;

type ReserveImageInput = { stoneId: number; eventId: number | null };

type FinaliseImageInput = {
  id: string;
  status: "pending" | "approved";
  width: number;
  height: number;
  largeBytes: number;
  thumbBytes: number;
  sha256: string;
};

const nowInSeconds = () => Math.floor(Date.now() / 1000);

const createImageId = () => {
  const randomBytes = crypto.getRandomValues(new Uint8Array(ID_BYTES));

  return btoa(String.fromCharCode(...randomBytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
};

/**
 * Step one of writing a photograph: a `processing` row that nothing public can see. A photograph
 * belonging to a chapter is a `journey` image, otherwise a `portrait`.
 */
export const reserveImage = async (
  db: D1Database,
  { stoneId, eventId }: ReserveImageInput
): Promise<string> => {
  const id = createImageId();

  await db
    .prepare(
      `INSERT INTO images (id, stone_id, event_id, role, status, created_at)
       VALUES (?, ?, ?, ?, 'processing', ?)`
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
