import { Hono } from "hono";

import { acceptFind } from "../lib/finds/acceptFind";
import { FindRefusedError } from "../lib/finds/findRefusals";
import { notifyAdmin } from "../lib/finds/notifyAdmin";
import { PhotoRefusedError } from "../lib/photos/photoErrors";

export const finds = new Hono<{ Bindings: Env }>();

finds.post("/stones/:id/finds", async (context) => {
  try {
    const accepted = await acceptFind(context.env, context.req.raw, context.req.param("id"));

    if (accepted.type === "repeated") return context.body(null, 200);

    if (accepted.status === "pending") {
      context.executionCtx.waitUntil(notifyAdmin(context.env.NOTIFY_WEBHOOK_URL, accepted.stoneId));
    }

    return context.body(null, 201);
  } catch (error) {
    if (error instanceof FindRefusedError && error.retryAfterSeconds !== null) {
      context.header("Retry-After", String(error.retryAfterSeconds));
    }

    if (error instanceof FindRefusedError || error instanceof PhotoRefusedError) {
      return context.json({ code: error.code, message: error.message }, error.status);
    }

    throw error;
  }
});
