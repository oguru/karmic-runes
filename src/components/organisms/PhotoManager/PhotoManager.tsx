import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { PhotoAdjuster } from "@/components/molecules/PhotoPicker/PhotoAdjuster";
import { PhotoPicker } from "@/components/molecules/PhotoPicker/PhotoPicker";
import { ADMIN_IMAGES_PATH } from "@/constants/admin";
import { IMAGE_ALT_LIMIT } from "@/constants/stones";
import { PHOTO_FIELD, UPLOAD_FILE_NAME } from "@/constants/uploads";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import { type PhotoView } from "@/models/photos/PhotoView";
import { type PublicImage } from "@/models/stones/PublicImage";
import layout from "@/styles/layout.module.css";
import { getImageUrl } from "@/utils/view/images";

import styles from "./PhotoManager.module.css";

type PhotoManagerProps = {
  images: PublicImage[];
  uploadPath: string;
  maxPhotos?: number;
  single?: boolean;
  frame?: PhotoFrame;
};

type PhotoEdit = { id: string; type: "replace" | "adjust" };

/**
 * Lists a rune's or chapter's photographs with their descriptions, order, framing, replacement and
 * removal, and adds new ones once they are framed and confirmed. Changes are saved as they are
 * made. With `single` the owner has one photograph: there is no ordering and it can always be
 * replaced. A `frame` is the shape the photographs are shown in: new ones are cropped to it and
 * listed in its outline.
 */
export const PhotoManager = ({
  images,
  uploadPath,
  maxPhotos = Infinity,
  single = false,
  frame
}: PhotoManagerProps) => {
  const { run, busy, error } = useAdminAction();
  const canAdd = images.length < (single ? 1 : maxPhotos);
  const canReplace = single || canAdd;
  const [removing, setRemoving] = useState<PublicImage | null>(null);
  const [editing, setEditing] = useState<PhotoEdit | null>(null);

  const isEditing = (image: PublicImage, type: PhotoEdit["type"]) =>
    editing?.id === image.id && editing.type === type;

  const toggleEditing = (image: PublicImage, type: PhotoEdit["type"]) =>
    setEditing(isEditing(image, type) ? null : { id: image.id, type });

  const upload = (photo: Blob, refresh: boolean) => {
    const form = new FormData();

    form.append(PHOTO_FIELD, photo, UPLOAD_FILE_NAME);

    return run(uploadPath, { method: "POST", body: form }, { refresh });
  };

  const add = async (photo: Blob) => (await upload(photo, true)) !== null;

  const replace = async (image: PublicImage, photo: Blob) => {
    const uploaded = await upload(photo, false);

    if (!uploaded) return false;

    const { id }: { id: string } = await uploaded.json();
    const ids = images.map((existing) => (existing.id === image.id ? id : existing.id));
    const ordered = await run(
      `${ADMIN_IMAGES_PATH}/order`,
      { method: "PUT", body: { ids } },
      { refresh: false }
    );

    if (!ordered) return false;

    setEditing(null);

    return (await run(`${ADMIN_IMAGES_PATH}/${image.id}`, { method: "DELETE" })) !== null;
  };

  const saveView = async (image: PublicImage, view: PhotoView) => {
    const saved = await run(`${ADMIN_IMAGES_PATH}/${image.id}/view`, { method: "PUT", body: view });

    if (!saved) return false;

    setEditing(null);

    return true;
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
    <div className={layout.stack}>
      {images.length > 0 && (
        <ul className={styles.list}>
          {images.map((image, index) => (
            <li key={image.id} className={styles.item}>
              <StonePhoto
                image={image}
                sizes="8rem"
                basePath={ADMIN_IMAGES_PATH}
                pebble={frame?.pebble}
              />
              <div className={layout.stack}>
                <TextField
                  label="Description for people who cannot see it"
                  defaultValue={image.alt ?? ""}
                  maxLength={IMAGE_ALT_LIMIT}
                  onBlur={(event) => saveDescription(image, event.target.value)}
                />
                <div className={layout.actions}>
                  {!single && (
                    <>
                      <Button onClick={() => move(index, -1)} disabled={busy || index === 0}>
                        Move earlier
                      </Button>
                      <Button
                        onClick={() => move(index, 1)}
                        disabled={busy || index === images.length - 1}
                      >
                        Move later
                      </Button>
                    </>
                  )}
                  <Button onClick={() => toggleEditing(image, "adjust")} disabled={busy}>
                    {isEditing(image, "adjust") ? "Cancel adjust" : "Adjust framing"}
                  </Button>
                  {canReplace && (
                    <Button onClick={() => toggleEditing(image, "replace")} disabled={busy}>
                      {isEditing(image, "replace") ? "Cancel replace" : "Replace"}
                    </Button>
                  )}
                  <Button onClick={() => setRemoving(image)} disabled={busy}>
                    Remove
                  </Button>
                </div>
                {isEditing(image, "adjust") && (
                  <PhotoAdjuster
                    photoUrl={getImageUrl(image.id, "large", ADMIN_IMAGES_PATH)}
                    view={image.view}
                    disabled={busy}
                    frame={frame}
                    onSave={(view) => saveView(image, view)}
                    onCancel={() => setEditing(null)}
                  />
                )}
                {isEditing(image, "replace") && (
                  <PhotoPicker
                    disabled={busy}
                    frame={frame}
                    onUpload={(photo) => replace(image, photo)}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      {canAdd && <PhotoPicker disabled={busy} frame={frame} onUpload={add} />}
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
