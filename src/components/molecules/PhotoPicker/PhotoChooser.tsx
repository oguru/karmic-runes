import { type ChangeEvent, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import layout from "@/styles/layout.module.css";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { PhotoProblemError } from "@/utils/photos/PhotoProblemError";
import { readPhoto } from "@/utils/photos/readPhoto";

import styles from "./PhotoPicker.module.css";

type PhotoChooserProps = {
  disabled?: boolean;
  onChoose: (photo: DecodedPhoto) => void;
};

const PROCESSING_FAILURE = "That photograph could not be prepared. Try another one.";

/**
 * The buttons to take or choose a photograph. It checks and decodes the one chosen and hands it to
 * `onChoose`, whose owner closes it when done, or says what is wrong with it.
 */
export const PhotoChooser = ({ disabled = false, onChoose }: PhotoChooserProps) => {
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);

  const handleChoice = async (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];

    event.target.value = "";

    if (!file) return;

    setProblem(null);
    setPreparing(true);

    try {
      onChoose(await readPhoto(file));
    } catch (error) {
      setProblem(error instanceof PhotoProblemError ? error.message : PROCESSING_FAILURE);
    } finally {
      setPreparing(false);
    }
  };

  const isBusy = disabled || preparing;

  return (
    <div className={styles.picker}>
      <div className={layout.actions}>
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
    </div>
  );
};
