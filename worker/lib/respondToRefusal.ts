import { type Context } from "hono";

import { FindRefusedError } from "./finds/findRefusals";
import { PhotoRefusedError } from "./photos/photoErrors";

/**
 * Answers a refused public submission with `{ code, message }`, plus `Retry-After` when waiting
 * would help. Anything else is a fault and is thrown on.
 */
export const respondToRefusal = (context: Context<{ Bindings: Env }>, error: unknown) => {
  if (error instanceof FindRefusedError && error.retryAfterSeconds !== null) {
    context.header("Retry-After", String(error.retryAfterSeconds));
  }

  if (error instanceof FindRefusedError || error instanceof PhotoRefusedError) {
    return context.json({ code: error.code, message: error.message }, error.status);
  }

  throw error;
};
