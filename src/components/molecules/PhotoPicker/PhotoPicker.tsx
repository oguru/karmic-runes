import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { useChosenPhoto } from "@/hooks/useChosenPhoto";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import layout from "@/styles/layout.module.css";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { getPhotoProblemMessage } from "@/utils/photos/getPhotoProblemMessage";

import { PhotoChooser } from "./PhotoChooser";
import { PhotoCropper } from "./PhotoCropper";

type PhotoPickerProps = {
  disabled?: boolean;
  frame?: PhotoFrame;
  onUpload: (photo: Blob) => Promise<boolean>;
};

/**
 * Takes or chooses a photograph, lets the person frame it (drag or pinch, zoom, move) and sends it
 * once they confirm. `onUpload` resolves true when the photograph was accepted; the picker then
 * goes back to the start. When it is refused the framing is kept so it can be tried again. A
 * `frame` fixes the crop's proportions and shows its outline over the photograph.
 */
export const PhotoPicker = ({ disabled = false, frame, onUpload }: PhotoPickerProps) => {
  const { photo, crop, setCrop, choose } = useChosenPhoto();
  const [problem, setProblem] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async () => {
    if (!photo || !crop) return;

    setProblem(null);
    setUploading(true);

    try {
      if (await onUpload(await cropPhoto(photo, crop, frame?.aspect))) choose(null);
    } catch (error) {
      setProblem(getPhotoProblemMessage(error));
    } finally {
      setUploading(false);
    }
  };

  if (!photo) return <PhotoChooser disabled={disabled} onChoose={choose} />;

  const isBusy = disabled || uploading;

  return (
    <div className={layout.stack}>
      <PhotoCropper
        photo={photo}
        busy={isBusy}
        frame={frame}
        onCropChange={setCrop}
        onCancel={() => choose(null)}
      >
        <Button tone="primary" onClick={upload} disabled={isBusy || !crop}>
          Use this photo
        </Button>
      </PhotoCropper>
      {uploading && <p role="status">Uploading…</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
};
