import { useState } from "react";

import { getFrameAspect, getInitialCrop } from "@/utils/photos/cropGeometry";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { PhotoProblemError } from "@/utils/photos/PhotoProblemError";

import { PhotoChooser } from "./PhotoChooser";
import styles from "./PhotoPicker.module.css";

type PhotoPickerProps = {
  disabled?: boolean;
  onUpload: (photo: Blob) => Promise<boolean>;
};

const PROCESSING_FAILURE = "That photograph could not be prepared. Try another one.";

/**
 * Takes or chooses a photograph and sends it as soon as it is chosen, framed to fit. `onUpload`
 * resolves true when the photograph was accepted.
 */
export const PhotoPicker = ({ disabled = false, onUpload }: PhotoPickerProps) => {
  const [problem, setProblem] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (photo: DecodedPhoto) => {
    setProblem(null);
    setUploading(true);

    try {
      await onUpload(await cropPhoto(photo, getInitialCrop(photo, getFrameAspect(photo))));
    } catch (error) {
      setProblem(error instanceof PhotoProblemError ? error.message : PROCESSING_FAILURE);
    } finally {
      photo.close();
      setUploading(false);
    }
  };

  return (
    <div className={styles.picker}>
      <PhotoChooser disabled={disabled || uploading} onChoose={upload} />
      {uploading && <p role="status">Uploading…</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
};
