import { useState } from "react";

import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { PhotoProblemError } from "@/utils/photos/PhotoProblemError";

import { PhotoChooser } from "./PhotoChooser";
import { PhotoCropper } from "./PhotoCropper";
import styles from "./PhotoPicker.module.css";

type PhotoPickerProps = {
  uploadLabel: string;
  disabled?: boolean;
  onUpload: (photo: Blob) => Promise<boolean>;
};

const PROCESSING_FAILURE = "That photograph could not be prepared. Try another one.";

/**
 * Takes or chooses a photograph, lets the person crop and zoom it in the browser, and sends the
 * result only once they confirm. `onUpload` resolves true when the photograph was accepted.
 */
export const PhotoPicker = ({ uploadLabel, disabled = false, onUpload }: PhotoPickerProps) => {
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const choose = (next: DecodedPhoto | null) => {
    photo?.close();
    setPhoto(next);
  };

  const handleConfirm = async (crop: PhotoCrop) => {
    if (!photo) return;

    setProblem(null);
    setUploading(true);

    try {
      if (await onUpload(await cropPhoto(photo, crop))) choose(null);
    } catch (error) {
      setProblem(error instanceof PhotoProblemError ? error.message : PROCESSING_FAILURE);
    } finally {
      setUploading(false);
    }
  };

  const isBusy = disabled || uploading;

  return (
    <div className={styles.picker}>
      {photo ? (
        <PhotoCropper
          photo={photo}
          confirmLabel={uploading ? "Uploading…" : uploadLabel}
          busy={isBusy}
          onConfirm={handleConfirm}
          onCancel={() => choose(null)}
        />
      ) : (
        <PhotoChooser disabled={isBusy} onChoose={choose} />
      )}
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
};
