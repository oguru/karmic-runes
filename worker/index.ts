import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

app.all("/api/*", (context) => context.json({ error: "not_found" }, 404));
app.all("*", (context) => context.env.ASSETS.fetch(context.req.raw));

export default app;
