import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { useChosenPhoto } from "@/hooks/useChosenPhoto";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import layout from "@/styles/layout.module.css";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { getPhotoProblemMessage } from "@/utils/photos/getPhotoProblemMessage";

import { PhotoDraftPicker } from "./PhotoDraftPicker";

type PhotoPickerProps = {
  disabled?: boolean;
  frame?: PhotoFrame;
  onUpload: (photo: Blob) => Promise<boolean>;
};

/**
 * A `PhotoDraftPicker` that sends the photograph once the person confirms. `onUpload` resolves
 * true when the photograph was accepted; the picker then goes back to the start. When it is
 * refused the framing is kept so it can be tried again.
 */
export const PhotoPicker = ({ disabled = false, frame, onUpload }: PhotoPickerProps) => {
  const draft = useChosenPhoto();
  const { photo, crop, choose } = draft;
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

  const isBusy = disabled || uploading;

  return (
    <div className={layout.stack}>
      <PhotoDraftPicker draft={draft} disabled={isBusy} frame={frame}>
        <Button tone="primary" onClick={upload} disabled={isBusy || !crop}>
          Use this photo
        </Button>
      </PhotoDraftPicker>
      {uploading && <p role="status">Uploading…</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
};
