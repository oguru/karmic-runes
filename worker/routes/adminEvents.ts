import { type Context, Hono } from "hono";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { deleteChapter, updateChapter } from "../lib/adminEventQueries";
import { chapterFieldsSchema } from "../lib/adminInput";
import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { findAdminChapter } from "../lib/findAdminChapter";
import { decideFind, type FindDecision } from "../lib/findModeration";
import { parseJsonBody } from "../lib/parseJsonBody";

const respondToDecision = async (context: Context<AdminEnv>, decision: FindDecision) => {
  const id = parseRuneNumber(context.req.param("id") ?? "");

  if (id === null || !(await decideFind(context.env.DB, id, decision))) {
    return context.json(NOT_FOUND, 404);
  }

  return context.body(null, 204);
};

export const adminEvents = new Hono<AdminEnv>();

adminEvents.post("/:id/approve", (context) => respondToDecision(context, "approved"));

adminEvents.post("/:id/reject", (context) => respondToDecision(context, "rejected"));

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
