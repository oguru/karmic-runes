import { Hono } from "hono";

import { VISIBILITY_TRANSITIONS } from "@/constants/stones";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { createChapter } from "../lib/adminEventQueries";
import {
  chapterFieldsSchema,
  newStoneSchema,
  stoneFieldsSchema,
  visibilitySchema
} from "../lib/adminInput";
import {
  createDraftStone,
  deleteStone,
  findMissingPublishRequirements,
  getAdminStone,
  getVisibility,
  isNumberLive,
  listFreeRuneNumbers,
  setVisibility,
  stoneExists,
  updateStone
} from "../lib/adminQueries";
import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND, NUMBER_TAKEN } from "../lib/apiErrors";
import { encodeEventCursor } from "../lib/eventCursor";
import { eventsQuery, stonesQuery } from "../lib/pageQueries";
import { toApiPage } from "../lib/paging";
import { parseJsonBody } from "../lib/parseJsonBody";
import { ADMIN_SOURCE, listEvents, listStones } from "../lib/stoneReads";

export const adminStones = new Hono<AdminEnv>();

adminStones.get("/", async (context) => {
  const query = stonesQuery.safeParse(context.req.query());

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listStones(context.env.DB, ADMIN_SOURCE, { before, limit });

  return context.json(toApiPage(page, String));
});

adminStones.get("/numbers", async (context) =>
  context.json({ numbers: await listFreeRuneNumbers(context.env.DB) })
);

adminStones.post("/", async (context) => {
  const body = await parseJsonBody(context.req.raw, newStoneSchema);

  if (!body.success) return context.json(INVALID_REQUEST, 400);

  const { number } = body.data;

  if (number !== null && (await isNumberLive(context.env.DB, number))) {
    return context.json(NUMBER_TAKEN, 409);
  }

  const id = await createDraftStone(context.env.DB, number);

  return context.json({ id }, 201);
});

adminStones.get("/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const stone = id === null ? null : await getAdminStone(context.env.DB, id);

  return stone ? context.json(stone) : context.json(NOT_FOUND, 404);
});

adminStones.put("/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));

  const current = id === null ? null : await getVisibility(context.env.DB, id);

  if (id === null || current === null) return context.json(NOT_FOUND, 404);

  const fields = await parseJsonBody(context.req.raw, stoneFieldsSchema);

  if (!fields.success) return context.json(INVALID_REQUEST, 400);

  const { number } = fields.data;

  if (current === "draft" && number !== null && (await isNumberLive(context.env.DB, number))) {
    return context.json(NUMBER_TAKEN, 409);
  }

  await updateStone(context.env.DB, id, fields.data);

  return context.body(null, 204);
});

adminStones.put("/:id/visibility", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const current = id === null ? null : await getVisibility(context.env.DB, id);

  if (id === null || current === null) return context.json(NOT_FOUND, 404);

  const body = await parseJsonBody(context.req.raw, visibilitySchema);

  if (!body.success) return context.json(INVALID_REQUEST, 400);

  const { visibility } = body.data;

  if (!VISIBILITY_TRANSITIONS[current].some(({ to }) => to === visibility)) {
    return context.json({ error: "invalid_transition" }, 409);
  }

  const missing =
    visibility === "published" ? await findMissingPublishRequirements(context.env.DB, id) : [];

  if (missing.length > 0) return context.json({ error: "not_ready", missing }, 422);

  await setVisibility(context.env.DB, id, visibility);

  return context.body(null, 204);
});

adminStones.delete("/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const current = id === null ? null : await getVisibility(context.env.DB, id);

  if (id === null || current === null) return context.json(NOT_FOUND, 404);
  await deleteStone(context.env.DB, context.env.PHOTOS, id);

  return context.body(null, 204);
});

adminStones.get("/:id/events", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const query = eventsQuery.safeParse(context.req.query());

  if (id === null || !(await stoneExists(context.env.DB, id))) return context.json(NOT_FOUND, 404);
  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listEvents(context.env.DB, ADMIN_SOURCE, id, { before, limit });

  return context.json(toApiPage(page, encodeEventCursor));
});

adminStones.post("/:id/events", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));

  if (id === null || !(await stoneExists(context.env.DB, id))) return context.json(NOT_FOUND, 404);

  const fields = await parseJsonBody(context.req.raw, chapterFieldsSchema);

  if (!fields.success) return context.json(INVALID_REQUEST, 400);

  const chapterId = await createChapter(context.env.DB, id, fields.data);

  return context.json({ id: chapterId }, 201);
});
