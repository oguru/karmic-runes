import { Hono } from "hono";

import { acceptContact } from "../lib/contact/acceptContact";
import { respondToRefusal } from "../lib/respondToRefusal";

export const contact = new Hono<{ Bindings: Env }>();

contact.post("/contact", async (context) => {
  try {
    await acceptContact(context.env, context.req.raw);

    return context.body(null, 201);
  } catch (error) {
    return respondToRefusal(context, error);
  }
});
