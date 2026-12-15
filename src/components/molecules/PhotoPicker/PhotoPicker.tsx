import { type ChangeEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { PhotoProblemError, processPhoto } from "@/utils/photos/processPhoto";

import styles from "./PhotoPicker.module.css";

type Preview = { blob: Blob; url: string };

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
  const [preview, setPreview] = useState<Preview | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!preview) return;

    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const handleChoice = async (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];

    event.target.value = "";

    if (!file) return;

    setProblem(null);
    setPreparing(true);

    try {
      const blob = await processPhoto(file);

      setPreview({ blob, url: URL.createObjectURL(blob) });
    } catch (error) {
      setPreview(null);
      setProblem(error instanceof PhotoProblemError ? error.message : PROCESSING_FAILURE);
    } finally {
      setPreparing(false);
    }
  };

  const handleUpload = async () => {
    if (!preview) return;

    setUploading(true);

    if (await onUpload(preview.blob)) setPreview(null);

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
            <Button onClick={() => setPreview(null)} disabled={isBusy}>
              Change
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
