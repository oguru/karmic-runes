import { Hono } from "hono";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { encodeEventCursor } from "../lib/eventCursor";
import { getHomeData } from "../lib/homeData";
import { eventsQuery, stonesQuery } from "../lib/pageQueries";
import { toApiPage } from "../lib/paging";
import {
  getPublicStone,
  listPublicEvents,
  listPublishedStones,
  publicStoneExists
} from "../lib/publicQueries";
import { contact } from "./contact";
import { finds } from "./finds";
import { privacy } from "./privacy";
import { reports } from "./reports";
import { unsubscribe } from "./unsubscribe";

export const publicApi = new Hono<{ Bindings: Env }>();

publicApi.use("*", async (context, next) => {
  await next();
  context.header("Cache-Control", "no-store");
});

publicApi.route("/", finds);
publicApi.route("/", reports);
publicApi.route("/", contact);
publicApi.route("/", privacy);
publicApi.route("/", unsubscribe);

publicApi.get("/home", async (context) => context.json(await getHomeData(context.env.DB)));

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
