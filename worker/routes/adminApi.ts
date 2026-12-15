import { Hono } from "hono";

import { type AdminEnv, requireAdmin } from "../lib/adminSession";
import { adminEvents } from "./adminEvents";
import { adminImages } from "./adminImages";
import { adminStones } from "./adminStones";

export const adminApi = new Hono<AdminEnv>();

adminApi.use("*", requireAdmin);

adminApi.get("/session", (context) =>
  context.json({ csrfToken: context.get("session").csrf_token })
);

adminApi.route("/stones", adminStones);
adminApi.route("/events", adminEvents);
adminApi.route("/", adminImages);
