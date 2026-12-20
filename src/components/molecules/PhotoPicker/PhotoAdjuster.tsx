import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { useStoredPhoto } from "@/hooks/useStoredPhoto";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import { type PhotoView } from "@/models/photos/PhotoView";
import layout from "@/styles/layout.module.css";
import { cropToView, viewToCrop } from "@/utils/photos/cropGeometry";
import { clampPhotoView, isSamePhotoView } from "@/utils/photos/photoView";

import { PhotoCropper } from "./PhotoCropper";

type PhotoAdjusterProps = {
  photoUrl: string;
  view: PhotoView;
  disabled?: boolean;
  frame?: PhotoFrame;
  onSave: (view: PhotoView) => Promise<boolean>;
  onCancel: () => void;
};

/**
 * Lets the person change how a stored photograph is framed (turned, zoomed and moved about) with
 * the same cropper used when it was added, starting from its current `view`. Only the framing is
 * saved: the photograph is never re-encoded, so nothing is lost and **Reset** brings back the
 * whole of it. A photograph cannot be zoomed out past what was kept when it was added. It keeps
 * the shape it was stored in, which is what a saved framing is measured against, so only the
 * outline of a `frame` is used and never its proportions.
 */
export const PhotoAdjuster = ({
  photoUrl,
  view,
  disabled = false,
  frame,
  onSave,
  onCancel
}: PhotoAdjusterProps) => {
  const { photo, problem } = useStoredPhoto(photoUrl);
  const [crop, setCrop] = useState<PhotoCrop | null>(null);
  const [resets, setResets] = useState(0);

  if (problem) {
    return (
      <div className={layout.stack}>
        <p role="alert">{problem}</p>
        <div className={layout.actions}>
          <Button onClick={onCancel}>Close</Button>
        </div>
      </div>
    );
  }

  if (!photo) return <p role="status">Loading the photograph…</p>;

  const outline = frame && { pebble: frame.pebble };
  const chosen = crop && clampPhotoView(cropToView(photo, undefined, crop));
  const unchanged = !chosen || isSamePhotoView(chosen, clampPhotoView(view));

  const save = async () => {
    if (chosen) await onSave(chosen);
  };

  return (
    <PhotoCropper
      key={resets}
      photo={photo}
      busy={disabled}
      frame={outline}
      initialCrop={resets === 0 ? viewToCrop(photo, undefined, view) : undefined}
      cancelLabel="Cancel"
      onCropChange={setCrop}
      onCancel={onCancel}
    >
      <Button tone="primary" onClick={save} disabled={disabled || unchanged}>
        Save framing
      </Button>
      <Button onClick={() => setResets(resets + 1)} disabled={disabled}>
        Reset
      </Button>
    </PhotoCropper>
  );
};
