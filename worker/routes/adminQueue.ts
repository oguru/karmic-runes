import { Hono } from "hono";

import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST } from "../lib/apiErrors";
import { listPendingFinds } from "../lib/findModeration";
import { queueQuery } from "../lib/pageQueries";
import { toApiPage } from "../lib/paging";

export const adminQueue = new Hono<AdminEnv>();

adminQueue.get("/", async (context) => {
  const query = queueQuery.safeParse(context.req.query());

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listPendingFinds(context.env.DB, { before, limit });

  return context.json(toApiPage(page, String));
});
