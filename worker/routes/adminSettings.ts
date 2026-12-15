import { Hono } from "hono";

import { settingsSchema } from "../lib/adminInput";
import { type AdminEnv } from "../lib/adminSession";
import { getAdminSettings, updateSettings } from "../lib/adminSettings";
import { INVALID_REQUEST } from "../lib/apiErrors";
import { parseJsonBody } from "../lib/parseJsonBody";
import { readUsage } from "../lib/usageCounts";

export const adminSettings = new Hono<AdminEnv>();

adminSettings.get("/settings", async (context) => {
  const settings = await getAdminSettings(context.env.DB);

  return settings ? context.json(settings) : context.json({ error: "unavailable" }, 503);
});

adminSettings.put("/settings", async (context) => {
  const settings = await parseJsonBody(context.req.raw, settingsSchema);

  if (!settings.success) return context.json(INVALID_REQUEST, 400);

  await updateSettings(context.env.DB, settings.data);

  return context.body(null, 204);
});

adminSettings.get("/usage", async (context) => context.json(await readUsage(context.env.DB)));
