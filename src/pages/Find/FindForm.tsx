import { type FormEvent, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { PhotoPicker } from "@/components/molecules/PhotoPicker/PhotoPicker";
import { TurnstileWidget } from "@/components/molecules/TurnstileWidget/TurnstileWidget";
import { FIND_LIMITS, FIND_OUTCOME_OPTIONS } from "@/constants/finds";
import { useBlobPreview } from "@/hooks/useBlobPreview";
import { type EventOutcome } from "@/models/events/EventOutcome";
import { type FindFields } from "@/models/finds/FindFields";
import { type PublicStone } from "@/models/stones/PublicStone";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./Find.module.css";
import { FindConfirmation } from "./FindConfirmation";
import { useFindSubmission } from "./useFindSubmission";

type FindFormProps = { stone: PublicStone };

type FindDraft = Omit<FindFields, "outcome"> & { outcome: EventOutcome | null };

const MISSING_PHOTO = "Add a photograph of the rune where you found it.";

export const FindForm = ({ stone }: FindFormProps) => {
  const { send, sending, sent, progress, failure, canSend, verificationRound, setTurnstileToken } =
    useFindSubmission(stone.id);
  const [photo, showPhoto] = useBlobPreview();
  const [draft, setDraft] = useState<FindDraft>({
    place: "",
    outcome: null,
    leftPlace: "",
    comment: ""
  });
  const [triedWithoutPhoto, setTriedWithoutPhoto] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const summaryId = useId();
  const photoMissing = triedWithoutPhoto && !photo;
  const summary = photoMissing ? MISSING_PHOTO : failure;

  useEffect(() => {
    if (summary) summaryRef.current?.focus();
  }, [summary]);

  if (sent) return <FindConfirmation stone={stone} />;

  const update = (patch: Partial<FindDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const { outcome } = draft;

    setTriedWithoutPhoto(true);

    if (!photo || outcome === null) return;

    await send({ photo: photo.blob, fields: { ...draft, outcome } });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h1>Found {getStoneTitle(stone)}?</h1>
      <div
        role="group"
        aria-labelledby="photo-heading"
        aria-describedby={photoMissing ? summaryId : undefined}
        className={styles.photo}
      >
        <h2 id="photo-heading">Your photograph</h2>
        <p>Photographs are public. Please avoid faces, number plates and house numbers.</p>
        {photo ? (
          <>
            <img className={styles.preview} src={photo.url} alt="The photograph you chose" />
            <div>
              <Button onClick={() => showPhoto(null)} disabled={sending}>
                Change photo
              </Button>
            </div>
          </>
        ) : (
          <PhotoPicker
            uploadLabel="Use this photo"
            disabled={sending}
            onUpload={(blob) => {
              showPhoto(blob);

              return Promise.resolve(true);
            }}
          />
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
      <RadioGroup
        legend="What did you do?"
        name="outcome"
        options={FIND_OUTCOME_OPTIONS}
        value={draft.outcome}
        required
        disabled={sending}
        onChange={(outcome) => update({ outcome })}
      />
      {draft.outcome === "moved" && (
        <TextField
          label="Where?"
          hint="Optional. A town or landmark is plenty."
          maxLength={FIND_LIMITS.leftPlace}
          value={draft.leftPlace}
          disabled={sending}
          onChange={(event) => update({ leftPlace: event.target.value })}
        />
      )}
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
