import { type FormEvent, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { PrivacyLink } from "@/components/atoms/PrivacyLink/PrivacyLink";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { PhotoChooser } from "@/components/molecules/PhotoPicker/PhotoChooser";
import { PhotoCropper } from "@/components/molecules/PhotoPicker/PhotoCropper";
import { TurnstileWidget } from "@/components/molecules/TurnstileWidget/TurnstileWidget";
import { FIND_LIMITS } from "@/constants/finds";
import { PRIVACY_PHOTOGRAPHS_SECTION_ID } from "@/constants/privacy";
import { HOW_THE_RUNES_WORK_SECTION_ID } from "@/constants/site";
import { useChosenPhoto } from "@/hooks/useChosenPhoto";
import { type FindFields } from "@/models/finds/FindFields";
import { type PublicStone } from "@/models/stones/PublicStone";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { getPhotoProblemMessage } from "@/utils/photos/getPhotoProblemMessage";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { formatRuneNumber, getStoneTitle } from "@/utils/view/stones";

import styles from "./Find.module.css";
import { FindConfirmation } from "./FindConfirmation";
import { useFindSubmission } from "./useFindSubmission";

type FindFormProps = { stone: PublicStone };

const MISSING_PHOTO = "Add a photograph of the rune where you found it.";

export const FindForm = ({ stone }: FindFormProps) => {
  const { send, sending, sent, progress, failure, canSend, verificationRound, setTurnstileToken } =
    useFindSubmission(stone.id);
  const { photo, crop, setCrop, choose } = useChosenPhoto();
  const [photoFailure, setPhotoFailure] = useState<string | null>(null);
  const [draft, setDraft] = useState<FindFields>({ place: "", comment: "", email: "" });
  const [triedWithoutPhoto, setTriedWithoutPhoto] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const summaryId = useId();
  const photoHintId = useId();
  const [portrait] = stone.portraits;
  const photoMissing = triedWithoutPhoto && !photo;
  const summary = photoMissing ? MISSING_PHOTO : (photoFailure ?? failure);
  const photoDescribedBy =
    [photoHintId, photoMissing && summaryId].filter(Boolean).join(" ") || undefined;

  useEffect(() => {
    if (summary) summaryRef.current?.focus();
  }, [summary]);

  if (sent || window.location.hash === "#preview-sent") {
    return <FindConfirmation stone={stone} watching={draft.email.trim() !== ""} />;
  }

  const choosePhoto = (next: DecodedPhoto | null) => {
    choose(next);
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
      setPhotoFailure(getPhotoProblemMessage(error));
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.intro}>
        {portrait && (
          <div className={styles.cameo}>
            <StonePhoto
              image={portrait}
              sizes="6.5rem"
              pebble={getRunePersonality(stone.id, stone.pebble).pebble}
              square
            />
          </div>
        )}
        <div className={styles.heading}>
          <p className={styles.number}>{formatRuneNumber(stone.id)}</p>
          <h1>Found {getStoneTitle(stone)}?</h1>
        </div>
        <p className={styles.lead}>
          The moment you pick up a rune, its gifts are bestowed upon you. Its karmic power becomes
          yours too, growing with every person who finds it after you.
        </p>
        <p>Leave it somewhere new and wonderful to strengthen its karmic blessing.</p>
        <p>
          <ButtonLink
            tone="text"
            to={`/about#${HOW_THE_RUNES_WORK_SECTION_ID}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            How the runes work
            <Glyph name="arrow" />
          </ButtonLink>
        </p>
      </div>
      <div
        role="group"
        aria-labelledby="photo-heading"
        aria-describedby={photoDescribedBy}
        className={styles.photo}
      >
        <h2 id="photo-heading">
          <Glyph name="camera" />
          Photograph of the rune
        </h2>
        <p id={photoHintId} className={styles.photoHint}>
          Once your find is approved, the photograph is public on this rune&rsquo;s page. Show the
          rune where you found it if you can, and avoid number plates, house numbers, faces unless
          everyone in the shot is happy to appear, and other identifying details.{" "}
          <PrivacyLink section={PRIVACY_PHOTOGRAPHS_SECTION_ID} />
        </p>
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
        glyph="pin"
        label="Where did you find it?"
        hint="A town or landmark is plenty. No need for an exact spot."
        required
        maxLength={FIND_LIMITS.place}
        value={draft.place}
        disabled={sending}
        onChange={(event) => update({ place: event.target.value })}
      />
      <TextArea
        glyph="feather"
        label="Anything to say? (optional)"
        hint={`${draft.comment.length} of ${FIND_LIMITS.comment} characters`}
        maxLength={FIND_LIMITS.comment}
        value={draft.comment}
        disabled={sending}
        onChange={(event) => update({ comment: event.target.value })}
      />
      <TextField
        glyph="envelope"
        label="Email me if someone else finds it (optional)"
        hint={
          <>
            Once your find is approved, we&rsquo;ll email you each time another finder adds to this
            rune&rsquo;s journey. Every email has an unsubscribe link, and your address is never
            shown on the site. <PrivacyLink />
          </>
        }
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        maxLength={FIND_LIMITS.email}
        value={draft.email}
        disabled={sending}
        onChange={(event) => update({ email: event.target.value })}
      />
      <TurnstileWidget key={verificationRound} action="find" onToken={setTurnstileToken} />
      {summary && (
        <p id={summaryId} ref={summaryRef} className={styles.summary} role="alert" tabIndex={-1}>
          {summary}
        </p>
      )}
      {sending && (
        <p className={styles.status} role="status">
          <progress value={progress} max={1} aria-label="Sending your find" /> Sending…
        </p>
      )}
      <div className={styles.submit}>
        <p className={styles.notice}>
          Submissions are public. Please avoid including personal information. <PrivacyLink />
        </p>
        <Button tone="primary" type="submit" disabled={!canSend}>
          Send my find
          <Glyph name="arrow" />
        </Button>
      </div>
    </form>
  );
};
