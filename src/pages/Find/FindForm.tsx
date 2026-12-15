import { type FormEvent, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { PhotoChooser } from "@/components/molecules/PhotoPicker/PhotoChooser";
import { PhotoCropper } from "@/components/molecules/PhotoPicker/PhotoCropper";
import { TurnstileWidget } from "@/components/molecules/TurnstileWidget/TurnstileWidget";
import { FIND_LIMITS } from "@/constants/finds";
import { type FindFields } from "@/models/finds/FindFields";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type PublicStone } from "@/models/stones/PublicStone";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { PhotoProblemError } from "@/utils/photos/PhotoProblemError";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./Find.module.css";
import { FindConfirmation } from "./FindConfirmation";
import { useFindSubmission } from "./useFindSubmission";

type FindFormProps = { stone: PublicStone };

const MISSING_PHOTO = "Add a photograph of the rune where you found it.";
const PHOTO_FAILURE = "That photograph could not be prepared. Try another one.";

export const FindForm = ({ stone }: FindFormProps) => {
  const { send, sending, sent, progress, failure, canSend, verificationRound, setTurnstileToken } =
    useFindSubmission(stone.id);
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [crop, setCrop] = useState<PhotoCrop | null>(null);
  const [photoFailure, setPhotoFailure] = useState<string | null>(null);
  const [draft, setDraft] = useState<FindFields>({ place: "", comment: "" });
  const [triedWithoutPhoto, setTriedWithoutPhoto] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const summaryId = useId();
  const photoMissing = triedWithoutPhoto && !photo;
  const summary = photoMissing ? MISSING_PHOTO : (photoFailure ?? failure);

  useEffect(() => () => photo?.close(), [photo]);

  useEffect(() => {
    if (summary) summaryRef.current?.focus();
  }, [summary]);

  if (sent) return <FindConfirmation stone={stone} />;

  const choosePhoto = (next: DecodedPhoto | null) => {
    setPhoto(next);
    setCrop(null);
    setPhotoFailure(null);
  };

  const update = (patch: Partial<FindFields>) => setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTriedWithoutPhoto(true);

    if (!photo || !crop) return;

    try {
      await send({ photo: await cropPhoto(photo, crop), fields: draft });
    } catch (error) {
      setPhotoFailure(error instanceof PhotoProblemError ? error.message : PHOTO_FAILURE);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h1>Found {getStoneTitle(stone)}?</h1>
      <p>You receive a rune&rsquo;s powers when you find it and pick it up for the first time.</p>
      <p>
        Its karmic blessing is enhanced if you decide to leave it somewhere new and interesting for
        someone else to find.
      </p>
      <div
        role="group"
        aria-labelledby="photo-heading"
        aria-describedby={photoMissing ? summaryId : undefined}
        className={styles.photo}
      >
        <h2 id="photo-heading">Your photograph</h2>
        <p>Photographs are public. Please avoid faces, number plates and house numbers.</p>
        {photo ? (
          <PhotoCropper
            photo={photo}
            busy={sending}
            onCropChange={setCrop}
            onCancel={() => choosePhoto(null)}
          />
        ) : (
          <PhotoChooser disabled={sending} onChoose={choosePhoto} />
        )}
      </div>
      <TextField
        label="Where did you find it?"
        hint="A town or landmark is plenty. No need for an exact spot."
        required
        maxLength={FIND_LIMITS.place}
        value={draft.place}
        disabled={sending}
        onChange={(event) => update({ place: event.target.value })}
      />
      <TextArea
        label="Anything to say? (optional)"
        hint={`${draft.comment.length} of ${FIND_LIMITS.comment} characters`}
        maxLength={FIND_LIMITS.comment}
        value={draft.comment}
        disabled={sending}
        onChange={(event) => update({ comment: event.target.value })}
      />
      <TurnstileWidget key={verificationRound} action="find" onToken={setTurnstileToken} />
      {summary && (
        <p id={summaryId} ref={summaryRef} className={styles.summary} role="alert" tabIndex={-1}>
          {summary}
        </p>
      )}
      {sending && (
        <p role="status">
          <progress value={progress} max={1} aria-label="Sending your find" /> Sending…
        </p>
      )}
      <div>
        <Button type="submit" disabled={!canSend}>
          Send my find
        </Button>
      </div>
    </form>
  );
};
