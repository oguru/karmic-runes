import { type FormEvent, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ADMIN_EVENTS_PATH } from "@/constants/admin";
import { FIND_LIMITS, MODERATION_NOTE_LIMIT } from "@/constants/finds";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type QueuedFind } from "@/models/events/QueuedFind";

import styles from "./AdminQueue.module.css";

type FindEditFormProps = { find: QueuedFind; onDone: () => void };

/**
 * Edits or clears the words of a find waiting for review, and records why in a note kept for the
 * curator only. A field left blank clears that text.
 */
export const FindEditForm = ({ find, onDone }: FindEditFormProps) => {
  const { run, busy, error } = useAdminAction();
  const [place, setPlace] = useState(find.place ?? "");
  const [leftPlace, setLeftPlace] = useState(find.leftPlace ?? "");
  const [comment, setComment] = useState(find.body ?? "");
  const [note, setNote] = useState("");

  const save = async (event: FormEvent) => {
    event.preventDefault();

    const response = await run(`${ADMIN_EVENTS_PATH}/${find.id}/moderation`, {
      method: "PUT",
      body: { place, leftPlace, comment, note }
    });

    if (response) onDone();
  };

  return (
    <form className={styles.form} onSubmit={save}>
      <TextField
        label="Place"
        maxLength={FIND_LIMITS.place}
        value={place}
        onChange={(event) => setPlace(event.target.value)}
      />
      {find.outcome === "moved" && (
        <TextField
          label="Where it was moved to"
          maxLength={FIND_LIMITS.leftPlace}
          value={leftPlace}
          onChange={(event) => setLeftPlace(event.target.value)}
        />
      )}
      <TextArea
        label="Comment"
        maxLength={FIND_LIMITS.comment}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <TextField
        label="Why it was changed (optional)"
        hint="Only you can see this."
        maxLength={MODERATION_NOTE_LIMIT}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <div className={styles.actions}>
        <Button type="submit" disabled={busy}>
          Save changes
        </Button>
        <Button onClick={onDone} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
};
