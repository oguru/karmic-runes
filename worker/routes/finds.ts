import { Hono } from "hono";

import { acceptFind } from "../lib/finds/acceptFind";
import { notifyAdmin } from "../lib/finds/notifyAdmin";
import { respondToRefusal } from "../lib/respondToRefusal";

export const finds = new Hono<{ Bindings: Env }>();

finds.post("/stones/:id/finds", async (context) => {
  try {
    const accepted = await acceptFind(context.env, context.req.raw, context.req.param("id"));

    if (accepted.type === "repeated") return context.body(null, 200);

    if (accepted.status === "pending") {
      context.executionCtx.waitUntil(
        notifyAdmin(context.env.NOTIFY_WEBHOOK_URL, accepted.runeNumber)
      );
    }

    return context.body(null, 201);
  } catch (error) {
    return respondToRefusal(context, error);
  }
});
