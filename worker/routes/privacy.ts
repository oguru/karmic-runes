import { Hono } from "hono";

import { NOT_FOUND } from "../lib/apiErrors";

export const privacy = new Hono<{ Bindings: Env }>();

/**
 * The name of the person responsible for the data kept on the site. It is a secret, not page text,
 * so it is in neither the code nor the pages and is sent only when a visitor asks to see it.
 */
privacy.get("/privacy/controller", (context) => {
  const name = (context.env.CONTROLLER_NAME ?? "").trim();

  return name ? context.json({ name }) : context.json(NOT_FOUND, 404);
});
