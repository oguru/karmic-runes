import { Hono } from "hono";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { stoneExists } from "../lib/adminQueries";
import { type AdminEnv, requireAdmin } from "../lib/adminSession";
import { prepareFinaliseImage, reserveImage } from "../lib/photos/imageRecords";
import { inspectPhoto } from "../lib/photos/inspectPhoto";
import { PhotoRefusedError } from "../lib/photos/photoErrors";
import { putPhoto } from "../lib/photos/photoStorage";
import { readPhotoUpload } from "../lib/photos/readPhotoUpload";
import { transcodePhoto } from "../lib/photos/transcodePhoto";

const NOT_FOUND = { error: "not_found" };

export const adminApi = new Hono<AdminEnv>();

adminApi.use("*", requireAdmin);

adminApi.get("/session", (context) =>
  context.json({ csrfToken: context.get("session").csrf_token })
);

adminApi.post("/stones/:id/images", async (context) => {
  const stoneId = parseRuneNumber(context.req.param("id"));
  const { DB: db, IMAGES: images, PHOTOS: photos } = context.env;

  if (stoneId === null || !(await stoneExists(db, stoneId))) return context.json(NOT_FOUND, 404);

  try {
    const bytes = await readPhotoUpload(context.req.raw);

    await inspectPhoto(images, bytes);

    const id = await reserveImage(db, { stoneId, eventId: null });
    const { variants, width, height, sha256 } = await transcodePhoto(images, bytes);

    await putPhoto(photos, id, variants);
    await db.batch([
      prepareFinaliseImage(db, {
        id,
        status: "approved",
        width,
        height,
        largeBytes: variants.large.length,
        thumbBytes: variants.thumb.length,
        sha256
      })
    ]);

    return context.json({ id }, 201);
  } catch (error) {
    if (!(error instanceof PhotoRefusedError)) throw error;

    return context.json({ code: error.code, message: error.message }, error.status);
  }
});
