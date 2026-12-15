import { Hono } from "hono";
import { z } from "zod";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { encodeEventCursor, parseEventCursor } from "../lib/eventCursor";
import { EVENTS_PAGE_SIZE, MAX_PAGE_SIZE, STONES_PAGE_SIZE, toApiPage } from "../lib/paging";
import {
  getPublicStone,
  listPublicEvents,
  listPublishedStones,
  publicStoneExists
} from "../lib/publicQueries";

const NOT_FOUND = { error: "not_found" };
const INVALID_REQUEST = { error: "invalid_request" };

const limitSchema = (defaultLimit: number) =>
  z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(defaultLimit);

const stonesQuery = z.object({
  before: z.coerce.number().int().positive().optional(),
  limit: limitSchema(STONES_PAGE_SIZE)
});

const eventsQuery = z.object({
  before: z
    .string()
    .transform(parseEventCursor)
    .pipe(z.object({ occurredAt: z.number(), id: z.number() }))
    .optional(),
  limit: limitSchema(EVENTS_PAGE_SIZE)
});

export const publicApi = new Hono<{ Bindings: Env }>();

publicApi.use("*", async (context, next) => {
  await next();
  context.header("Cache-Control", "no-store");
});

publicApi.get("/stones", async (context) => {
  const query = stonesQuery.safeParse(context.req.query());

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listPublishedStones(context.env.DB, { before, limit });

  return context.json(toApiPage(page, String));
});

publicApi.get("/stones/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const stone = id === null ? null : await getPublicStone(context.env.DB, id);

  return stone ? context.json(stone) : context.json(NOT_FOUND, 404);
});

publicApi.get("/stones/:id/events", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const query = eventsQuery.safeParse(context.req.query());

  if (id === null || !(await publicStoneExists(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listPublicEvents(context.env.DB, id, { before, limit });

  return context.json(toApiPage(page, encodeEventCursor));
});
