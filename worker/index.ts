import { Hono } from "hono";

import { runCleanup } from "./cron/runCleanup";
import { forwardToInboxes } from "./lib/forwardToInboxes";
import { securityHeaders } from "./lib/securityHeaders";
import { adminApi } from "./routes/adminApi";
import { auth } from "./routes/auth";
import { images } from "./routes/images";
import { pages, renderNotFound } from "./routes/pages";
import { publicApi } from "./routes/publicApi";
import { seo } from "./routes/seo";

const app = new Hono<{ Bindings: Env }>({ strict: false });

app.use(securityHeaders);
app.route("/api/admin", adminApi);
app.route("/", auth);
app.route("/api", publicApi);
app.route("/images", images);
app.route("/", seo);
app.route("/", pages);
app.all("/api/*", (context) => context.json({ error: "not_found" }, 404));
app.notFound(renderNotFound);

export default {
  fetch: app.fetch,
  scheduled: (_controller, env) => runCleanup(env),
  email: forwardToInboxes
} satisfies ExportedHandler<Env>;
