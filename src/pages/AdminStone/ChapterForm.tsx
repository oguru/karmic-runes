import { type FormEvent, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { PhotoManager } from "@/components/organisms/PhotoManager/PhotoManager";
import { ADMIN_EVENTS_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import { CHAPTER_LIMITS } from "@/constants/stones";
import { MAX_PHOTOS_PER_CHAPTER } from "@/constants/uploads";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type AdminChapterFields } from "@/models/events/AdminChapterFields";
import { type AdminChapterType } from "@/models/events/AdminChapterType";
import { type PublicEvent } from "@/models/events/PublicEvent";
import layout from "@/styles/layout.module.css";
import { dateOnlyFromSeconds } from "@/utils/dates/dateOnly";
import { classNames } from "@/utils/view/classNames";

import styles from "./AdminStone.module.css";

type ChapterFormProps = {
  stoneId: number;
  type: AdminChapterType;
  chapter?: PublicEvent;
  onDone: () => void;
};

const toChapterFields = (type: AdminChapterType, chapter?: PublicEvent): AdminChapterFields => ({
  type,
  occurredOn: dateOnlyFromSeconds(chapter?.occurredAt ?? Date.now() / 1000),
  place: chapter?.place ?? "",
  body: chapter?.body ?? ""
});

/**
 * Adds a release or a note to a rune, or edits one. A chapter's photographs can be managed once it
 * exists.
 */
export const ChapterForm = ({ stoneId, type, chapter, onDone }: ChapterFormProps) => {
  const { run, busy, error } = useAdminAction();
  const [fields, setFields] = useState(() => toChapterFields(type, chapter));
  const isRelease = type === "released";

  const update = (patch: Partial<AdminChapterFields>) =>
    setFields((current) => ({ ...current, ...patch }));

  const save = async (event: FormEvent) => {
    event.preventDefault();

    const path = chapter
      ? `${ADMIN_EVENTS_PATH}/${chapter.id}`
      : `${ADMIN_STONES_PATH}/${stoneId}/events`;
    const response = await run(path, { method: chapter ? "PUT" : "POST", body: fields });

    if (response) onDone();
  };

  return (
    <div className={classNames(layout.stack, styles.chapterForm)}>
      <form className={layout.stack} onSubmit={save}>
        <TextField
          label={isRelease ? "Date released" : "Date"}
          type="date"
          required
          value={fields.occurredOn}
          onChange={(event) => update({ occurredOn: event.target.value })}
        />
        {isRelease && (
          <TextField
            label="Place"
            hint="A town, park or landmark, never an exact address."
            required
            maxLength={CHAPTER_LIMITS.place}
            value={fields.place}
            onChange={(event) => update({ place: event.target.value })}
          />
        )}
        <TextArea
          label={isRelease ? "Note (optional)" : "Note"}
          required={!isRelease}
          maxLength={CHAPTER_LIMITS.body}
          value={fields.body}
          onChange={(event) => update({ body: event.target.value })}
        />
        {error && <p role="alert">{error}</p>}
        <div className={layout.actions}>
          <Button type="submit" disabled={busy}>
            {chapter ? "Save chapter" : "Add chapter"}
          </Button>
          <Button onClick={onDone} disabled={busy}>
            Cancel
          </Button>
        </div>
      </form>
      {chapter && (
        <PhotoManager
          images={chapter.images}
          uploadPath={`${ADMIN_EVENTS_PATH}/${chapter.id}/images`}
          maxPhotos={MAX_PHOTOS_PER_CHAPTER}
        />
      )}
    </div>
  );
};
