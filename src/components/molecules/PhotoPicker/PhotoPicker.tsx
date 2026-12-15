import { type ChangeEvent, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { useBlobPreview } from "@/hooks/useBlobPreview";
import { PhotoProblemError, processPhoto } from "@/utils/photos/processPhoto";

import styles from "./PhotoPicker.module.css";

type PhotoPickerProps = {
  uploadLabel: string;
  disabled?: boolean;
  onUpload: (photo: Blob) => Promise<boolean>;
};

const PROCESSING_FAILURE = "That photograph could not be prepared. Try another one.";

/**
 * Takes or chooses a photograph, prepares it in the browser, shows the result and sends it only
 * once the person confirms. `onUpload` resolves true when the photograph was accepted.
 */
export const PhotoPicker = ({ uploadLabel, disabled = false, onUpload }: PhotoPickerProps) => {
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const [preview, showPreview] = useBlobPreview();
  const [problem, setProblem] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleChoice = async (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];

    event.target.value = "";

    if (!file) return;

    setProblem(null);
    setPreparing(true);

    try {
      showPreview(await processPhoto(file));
    } catch (error) {
      showPreview(null);
      setProblem(error instanceof PhotoProblemError ? error.message : PROCESSING_FAILURE);
    } finally {
      setPreparing(false);
    }
  };

  const handleUpload = async () => {
    if (!preview) return;

    setUploading(true);

    if (await onUpload(preview.blob)) showPreview(null);

    setUploading(false);
  };

  const isBusy = disabled || preparing || uploading;

  return (
    <div className={styles.picker}>
      <div className={styles.choices}>
        <Button onClick={() => cameraInput.current?.click()} disabled={isBusy}>
          Take a photo
        </Button>
        <Button onClick={() => libraryInput.current?.click()} disabled={isBusy}>
          Choose a photo
        </Button>
      </div>
      <input
        ref={cameraInput}
        className={styles.input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleChoice}
      />
      <input
        ref={libraryInput}
        className={styles.input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChoice}
      />
      {preparing && <p role="status">Preparing your photograph…</p>}
      {problem && <p role="alert">{problem}</p>}
      {preview && (
        <div className={styles.preview}>
          <img className={styles.image} src={preview.url} alt="Preview of the chosen photograph" />
          <div className={styles.choices}>
            <Button onClick={handleUpload} disabled={isBusy}>
              {uploading ? "Uploading…" : uploadLabel}
            </Button>
            <Button onClick={() => showPreview(null)} disabled={isBusy}>
              Change
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
