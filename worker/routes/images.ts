import { type Context, Hono } from "hono";

import { type ImageVariant } from "@/models/images/ImageVariant";

import { getPhoto } from "../lib/photos/photoStorage";
import { publicImageExists } from "../lib/publicQueries";

const IMAGE_ID = /^[A-Za-z0-9_-]{22}$/;
const IMAGE_CACHE_SECONDS = 3600;

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; sandbox",
  "Cross-Origin-Resource-Policy": "same-site"
};

const notFound = (context: Context) =>
  context.json({ error: "not_found" }, 404, { ...BASE_HEADERS, "Cache-Control": "no-store" });

const matchesEtag = (ifNoneMatch: string | undefined, etag: string) =>
  ifNoneMatch?.split(",").some((candidate) => candidate.trim() === etag) ?? false;

const serveImage = async (context: Context<{ Bindings: Env }>, variant: ImageVariant) => {
  const id = context.req.param("id") ?? "";

  if (!IMAGE_ID.test(id) || !(await publicImageExists(context.env.DB, id))) {
    return notFound(context);
  }

  const etag = `"${id}-${variant}"`;
  const headers = {
    ...BASE_HEADERS,
    "Cache-Control": `public, max-age=${IMAGE_CACHE_SECONDS}`,
    ETag: etag
  };

  if (matchesEtag(context.req.header("If-None-Match"), etag)) {
    return context.body(null, 304, headers);
  }

  const bytes = await getPhoto(context.env.PHOTOS, id, variant, IMAGE_CACHE_SECONDS);

  if (!bytes) return notFound(context);

  return context.body(bytes, 200, { ...headers, "Content-Type": "image/webp" });
};

export const images = new Hono<{ Bindings: Env }>();

images.get("/:id", (context) => serveImage(context, "large"));
images.get("/:id/thumb", (context) => serveImage(context, "thumb"));
