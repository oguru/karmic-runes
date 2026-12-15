import { prepareFinaliseImage, reserveImage } from "./imageRecords";
import { inspectPhoto } from "./inspectPhoto";
import { putPhoto } from "./photoStorage";
import { readPhotoUpload } from "./readPhotoUpload";
import { transcodePhoto } from "./transcodePhoto";

type PhotoOwner = { stoneId: number; eventId: number | null };

/**
 * Takes an uploaded photograph through the whole pipeline (read, inspect, re-encode, store) and
 * leaves it approved. Throws `PhotoRefusedError` for a file that is not an acceptable photograph.
 */
export const storePhotoUpload = async (
  { DB: db, IMAGES: images, PHOTOS: photos }: Pick<Env, "DB" | "IMAGES" | "PHOTOS">,
  request: Request,
  owner: PhotoOwner
): Promise<string> => {
  const bytes = await readPhotoUpload(request);

  await inspectPhoto(images, bytes);

  const id = await reserveImage(db, owner);
  const { variants, width, height, sha256 } = await transcodePhoto(images, bytes);

  await putPhoto(photos, id, variants);
  await db.batch([
    prepareFinaliseImage(db, {
      id,
      status: "approved",
      width,
      height,
      largeBytes: variants.large.length,
      thumbBytes: variants.thumb.length,
      sha256
    })
  ]);

  return id;
};
