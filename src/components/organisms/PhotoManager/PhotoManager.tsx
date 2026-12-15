import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { PhotoPicker } from "@/components/molecules/PhotoPicker/PhotoPicker";
import { ADMIN_IMAGES_PATH } from "@/constants/admin";
import { IMAGE_ALT_LIMIT } from "@/constants/stones";
import { PHOTO_FIELD } from "@/constants/uploads";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type PublicImage } from "@/models/stones/PublicImage";

import styles from "./PhotoManager.module.css";

type PhotoManagerProps = {
  images: PublicImage[];
  uploadPath: string;
  maxPhotos?: number;
  addLabel: string;
};

const UPLOAD_FILE_NAME = "photo.jpg";

/**
 * Lists a rune's or chapter's photographs with their descriptions, order and removal, and adds
 * new ones. Changes are saved as they are made.
 */
export const PhotoManager = ({
  images,
  uploadPath,
  maxPhotos = Infinity,
  addLabel
}: PhotoManagerProps) => {
  const { run, busy, error } = useAdminAction();
  const [removing, setRemoving] = useState<PublicImage | null>(null);

  const upload = async (photo: Blob) => {
    const form = new FormData();

    form.append(PHOTO_FIELD, photo, UPLOAD_FILE_NAME);

    return (await run(uploadPath, { method: "POST", body: form })) !== null;
  };

  const saveDescription = async (image: PublicImage, alt: string) => {
    if (alt === (image.alt ?? "")) return;

    await run(
      `${ADMIN_IMAGES_PATH}/${image.id}`,
      { method: "PUT", body: { alt } },
      { refresh: false }
    );
  };

  const move = async (index: number, offset: number) => {
    const ids = images.map(({ id }) => id);
    const [moved] = ids.splice(index, 1);

    if (moved === undefined) return;

    ids.splice(index + offset, 0, moved);

    await run(`${ADMIN_IMAGES_PATH}/order`, { method: "PUT", body: { ids } });
  };

  const remove = async (image: PublicImage) => {
    await run(`${ADMIN_IMAGES_PATH}/${image.id}`, { method: "DELETE" });
    setRemoving(null);
  };

  return (
    <div className={styles.manager}>
      {images.length > 0 && (
        <ul className={styles.list}>
          {images.map((image, index) => (
            <li key={image.id} className={styles.item}>
              <div className={styles.thumb}>
                <StonePhoto image={image} sizes="8rem" basePath={ADMIN_IMAGES_PATH} />
              </div>
              <div className={styles.details}>
                <TextField
                  label="Description for people who cannot see it"
                  defaultValue={image.alt ?? ""}
                  maxLength={IMAGE_ALT_LIMIT}
                  onBlur={(event) => saveDescription(image, event.target.value)}
                />
                <div className={styles.actions}>
                  <Button onClick={() => move(index, -1)} disabled={busy || index === 0}>
                    Move earlier
                  </Button>
                  <Button
                    onClick={() => move(index, 1)}
                    disabled={busy || index === images.length - 1}
                  >
                    Move later
                  </Button>
                  <Button onClick={() => setRemoving(image)} disabled={busy}>
                    Remove
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      {images.length < maxPhotos && (
        <PhotoPicker uploadLabel={addLabel} disabled={busy} onUpload={upload} />
      )}
      {removing && (
        <ConfirmDialog
          title="Remove this photograph?"
          message="The photograph is deleted for good and cannot be brought back."
          confirmLabel="Remove photograph"
          busy={busy}
          onConfirm={() => remove(removing)}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
};
