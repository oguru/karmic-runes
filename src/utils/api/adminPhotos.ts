import { ADMIN_IMAGES_PATH } from "@/constants/admin";
import { PHOTO_FIELD, UPLOAD_FILE_NAME } from "@/constants/uploads";
import { type AdminActionRunner } from "@/hooks/useAdminAction";
import { type PublicImage } from "@/models/stones/PublicImage";

type ReplacePhotoOptions = {
  uploadPath: string;
  images: PublicImage[];
  replaced: PublicImage;
  photo: Blob;
  refresh: boolean;
};

/** Uploads `photo` to `uploadPath`. The response is null if it was refused. */
export const uploadPhoto = (
  run: AdminActionRunner,
  uploadPath: string,
  photo: Blob,
  refresh: boolean
) => {
  const form = new FormData();

  form.append(PHOTO_FIELD, photo, UPLOAD_FILE_NAME);

  return run(uploadPath, { method: "POST", body: form }, { refresh });
};

/**
 * Uploads `photo` in place of `replaced` among `images`, then deletes `replaced`. Resolves false
 * if a step failed. The page's data is reloaded after the last step if `refresh` is true.
 */
export const replacePhoto = async (
  run: AdminActionRunner,
  { uploadPath, images, replaced, photo, refresh }: ReplacePhotoOptions
) => {
  const uploaded = await uploadPhoto(run, uploadPath, photo, false);

  if (!uploaded) return false;

  const { id }: { id: string } = await uploaded.json();
  const ids = images.map((image) => (image.id === replaced.id ? id : image.id));
  const ordered = await run(
    `${ADMIN_IMAGES_PATH}/order`,
    { method: "PUT", body: { ids } },
    { refresh: false }
  );

  if (!ordered) return false;

  return (
    (await run(`${ADMIN_IMAGES_PATH}/${replaced.id}`, { method: "DELETE" }, { refresh })) !== null
  );
};
