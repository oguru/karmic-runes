import { type Context, Hono } from "hono";

import { MAX_PHOTOS_PER_CHAPTER } from "@/constants/uploads";
import { type ImageVariant } from "@/models/images/ImageVariant";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import {
  deleteImage,
  getImageOwner,
  hasRoomForChapterPhoto,
  orderImages,
  setImageAlt,
  setImageView
} from "../lib/adminImageQueries";
import { imageAltSchema, imageOrderSchema, imageViewSchema } from "../lib/adminInput";
import { stoneExists } from "../lib/adminQueries";
import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { findAdminChapter } from "../lib/findAdminChapter";
import { rejectPendingPhoto } from "../lib/findModeration";
import { parseJsonBody } from "../lib/parseJsonBody";
import { IMAGE_HEADERS, IMAGE_ID } from "../lib/photos/imageResponse";
import { PhotoRefusedError } from "../lib/photos/photoErrors";
import { getPhoto } from "../lib/photos/photoStorage";
import { storePhotoUpload } from "../lib/photos/storePhotoUpload";

const readImageId = (context: Context<AdminEnv>) => {
  const id = context.req.param("id") ?? "";

  return IMAGE_ID.test(id) ? id : null;
};

const respondToUpload = async (
  context: Context<AdminEnv>,
  owner: { stoneId: number; eventId: number | null }
) => {
  try {
    const id = await storePhotoUpload(context.env, context.req.raw, owner);

    return context.json({ id }, 201);
  } catch (error) {
    if (!(error instanceof PhotoRefusedError)) throw error;

    return context.json({ code: error.code, message: error.message }, error.status);
  }
};

const previewImage = async (context: Context<AdminEnv>, variant: ImageVariant) => {
  const id = readImageId(context);
  const owner = id === null ? null : await getImageOwner(context.env.DB, id);
  const bytes = id !== null && owner ? await getPhoto(context.env.PHOTOS, id, variant) : null;

  if (!bytes) return context.json(NOT_FOUND, 404);

  return context.body(bytes, 200, { ...IMAGE_HEADERS, "Content-Type": "image/webp" });
};

export const adminImages = new Hono<AdminEnv>();

adminImages.post("/stones/:id/images", async (context) => {
  const stoneId = parseRuneNumber(context.req.param("id"));

  if (stoneId === null || !(await stoneExists(context.env.DB, stoneId))) {
    return context.json(NOT_FOUND, 404);
  }

  return respondToUpload(context, { stoneId, eventId: null });
});

adminImages.post("/events/:id/images", async (context) => {
  const chapter = await findAdminChapter(context);

  if (!chapter) return context.json(NOT_FOUND, 404);

  if (!(await hasRoomForChapterPhoto(context.env.DB, chapter.id))) {
    return context.json(
      {
        code: "too_many_photos",
        message: `A chapter can have at most ${MAX_PHOTOS_PER_CHAPTER} photographs.`
      },
      409
    );
  }

  return respondToUpload(context, { stoneId: chapter.stone_id, eventId: chapter.id });
});

adminImages.get("/images/:id", (context) => previewImage(context, "large"));
adminImages.get("/images/:id/thumb", (context) => previewImage(context, "thumb"));

adminImages.put("/images/order", async (context) => {
  const body = await parseJsonBody(context.req.raw, imageOrderSchema);

  if (!body.success) return context.json(INVALID_REQUEST, 400);

  return (await orderImages(context.env.DB, body.data.ids))
    ? context.body(null, 204)
    : context.json(INVALID_REQUEST, 400);
});

adminImages.put("/images/:id", async (context) => {
  const id = readImageId(context);

  if (id === null || !(await getImageOwner(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  const body = await parseJsonBody(context.req.raw, imageAltSchema);

  if (!body.success) return context.json(INVALID_REQUEST, 400);

  await setImageAlt(context.env.DB, id, body.data.alt);

  return context.body(null, 204);
});

adminImages.put("/images/:id/view", async (context) => {
  const id = readImageId(context);

  if (id === null || !(await getImageOwner(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  const body = await parseJsonBody(context.req.raw, imageViewSchema);

  if (!body.success) return context.json(INVALID_REQUEST, 400);

  await setImageView(context.env.DB, id, body.data);

  return context.body(null, 204);
});

adminImages.post("/images/:id/reject", async (context) => {
  const id = readImageId(context);

  if (id === null || !(await rejectPendingPhoto(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  return context.body(null, 204);
});

adminImages.delete("/images/:id", async (context) => {
  const id = readImageId(context);

  if (id === null || !(await getImageOwner(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  await deleteImage(context.env.DB, context.env.PHOTOS, id);

  return context.body(null, 204);
});
