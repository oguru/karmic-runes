import { Hono } from "hono";

import { NOT_FOUND } from "../lib/apiErrors";
import { removeWatcher } from "../lib/watchers/watcherRecords";

export const unsubscribe = new Hono<{ Bindings: Env }>();

/**
 * Stops the emails an unsubscribe link stands for. The token in the address is the only proof
 * needed, so there is no sign-in and no verification; it is 128 random bits. Mail apps call this
 * with a POST for their one-click unsubscribe, and the unsubscribe page calls it for the visitor.
 */
unsubscribe.post("/unsubscribe/:token", async (context) => {
  const rune = await removeWatcher(context.env.DB, context.req.param("token"));

  return rune ? context.json(rune) : context.json(NOT_FOUND, 404);
});
