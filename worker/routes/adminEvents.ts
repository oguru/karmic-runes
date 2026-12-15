import { Hono } from "hono";

import { deleteChapter, updateChapter } from "../lib/adminEventQueries";
import { chapterFieldsSchema } from "../lib/adminInput";
import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { findAdminChapter } from "../lib/findAdminChapter";
import { parseJsonBody } from "../lib/parseJsonBody";

export const adminEvents = new Hono<AdminEnv>();

adminEvents.put("/:id", async (context) => {
  const chapter = await findAdminChapter(context);

  if (!chapter) return context.json(NOT_FOUND, 404);

  const fields = await parseJsonBody(context.req.raw, chapterFieldsSchema);

  if (!fields.success || fields.data.type !== chapter.type) {
    return context.json(INVALID_REQUEST, 400);
  }

  await updateChapter(context.env.DB, chapter.id, fields.data);

  return context.body(null, 204);
});

adminEvents.delete("/:id", async (context) => {
  const chapter = await findAdminChapter(context);

  if (!chapter) return context.json(NOT_FOUND, 404);

  await deleteChapter(context.env.DB, context.env.PHOTOS, chapter.id);

  return context.body(null, 204);
});
