import { Hono } from "hono";

import { acceptFind } from "../lib/finds/acceptFind";
import { notifyAdmin } from "../lib/finds/notifyAdmin";
import { respondToRefusal } from "../lib/respondToRefusal";
import { announceFind } from "../lib/watchers/announceFind";

export const finds = new Hono<{ Bindings: Env }>();

finds.post("/stones/:id/finds", async (context) => {
  try {
    const accepted = await acceptFind(context.env, context.req.raw, context.req.param("id"));

    if (accepted.type === "repeated") return context.body(null, 200);

    context.executionCtx.waitUntil(
      accepted.status === "pending"
        ? notifyAdmin(context.env, accepted.runeNumber)
        : announceFind(context.env, accepted.eventId)
    );

    return context.body(null, 201);
  } catch (error) {
    return respondToRefusal(context, error);
  }
});
