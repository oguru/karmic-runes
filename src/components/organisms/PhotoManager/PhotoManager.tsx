import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { PhotoAdjuster } from "@/components/molecules/PhotoPicker/PhotoAdjuster";
import { PhotoDraftPicker } from "@/components/molecules/PhotoPicker/PhotoDraftPicker";
import { PhotoPicker } from "@/components/molecules/PhotoPicker/PhotoPicker";
import { ADMIN_IMAGES_PATH } from "@/constants/admin";
import { IMAGE_ALT_LIMIT } from "@/constants/stones";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import { type PhotoView } from "@/models/photos/PhotoView";
import { type PublicImage } from "@/models/stones/PublicImage";
import layout from "@/styles/layout.module.css";
import { replacePhoto, uploadPhoto } from "@/utils/api/adminPhotos";
import { type ChosenPhoto } from "@/utils/photos/ChosenPhoto";
import { getImageUrl } from "@/utils/view/images";

import styles from "./PhotoManager.module.css";

type PhotoManagerProps = {
  images: PublicImage[];
  uploadPath: string;
  maxPhotos?: number;
  single?: boolean;
  frame?: PhotoFrame;
  draft?: ChosenPhoto;
};

type PhotoEdit = { id: string; type: "replace" | "adjust" };

/**
 * Lists a rune's or chapter's photographs with their descriptions, order, framing, replacement and
 * removal, and adds new ones once they are framed and confirmed. Changes are saved as they are
 * made. With `single` the owner has one photograph: there is no ordering and it can always be
 * replaced. A `frame` is the shape the photographs are shown in: new ones are cropped to it and
 * listed in its outline. With a `draft`, a new or replacement photograph is only chosen and framed
 * here, into `draft`, and the owner uploads it when it saves.
 */
export const PhotoManager = ({
  images,
  uploadPath,
  maxPhotos = Infinity,
  single = false,
  frame,
  draft
}: PhotoManagerProps) => {
  const { run, busy, error } = useAdminAction();
  const canAdd = images.length < (single ? 1 : maxPhotos);
  const canReplace = single || canAdd;
  const [removing, setRemoving] = useState<PublicImage | null>(null);
  const [editing, setEditing] = useState<PhotoEdit | null>(null);

  const isEditing = (image: PublicImage, type: PhotoEdit["type"]) =>
    editing?.id === image.id && editing.type === type;

  const toggleEditing = (image: PublicImage, type: PhotoEdit["type"]) => {
    draft?.choose(null);
    setEditing(isEditing(image, type) ? null : { id: image.id, type });
  };

  const add = async (photo: Blob) => (await uploadPhoto(run, uploadPath, photo, true)) !== null;

  const replace = async (image: PublicImage, photo: Blob) => {
    const replaced = await replacePhoto(run, {
      uploadPath,
      images,
      replaced: image,
      photo,
      refresh: true
    });

    if (replaced) setEditing(null);

    return replaced;
  };

  const renderPicker = (onUpload: (photo: Blob) => Promise<boolean>) =>
    draft ? (
      <PhotoDraftPicker draft={draft} disabled={busy} frame={frame} />
    ) : (
      <PhotoPicker disabled={busy} frame={frame} onUpload={onUpload} />
    );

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
                {isEditing(image, "replace") && renderPicker((photo) => replace(image, photo))}
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      {canAdd && renderPicker(add)}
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
