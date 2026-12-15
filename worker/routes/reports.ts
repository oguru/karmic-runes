import { Hono } from "hono";

import { acceptReport } from "../lib/reports/acceptReport";
import { respondToRefusal } from "../lib/respondToRefusal";

export const reports = new Hono<{ Bindings: Env }>();

reports.post("/reports", async (context) => {
  try {
    const accepted = await acceptReport(context.env, context.req.raw);

    return context.body(null, accepted.type === "recorded" ? 201 : 200);
  } catch (error) {
    return respondToRefusal(context, error);
  }
});
