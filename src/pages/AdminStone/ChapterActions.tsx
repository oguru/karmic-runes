import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { ADMIN_EVENTS_PATH } from "@/constants/admin";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type PublicEvent } from "@/models/events/PublicEvent";
import layout from "@/styles/layout.module.css";
import { isAdminChapterType } from "@/utils/events/isAdminChapterType";

import { ChapterForm } from "./ChapterForm";

type ChapterActionsProps = { stoneId: number; chapter: PublicEvent };

/**
 * Edit and remove controls under a chapter. Finds are visitors' words, so they get none.
 */
export const ChapterActions = ({ stoneId, chapter }: ChapterActionsProps) => {
  const { run, busy, error } = useAdminAction();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (!isAdminChapterType(chapter.type)) return null;

  const remove = async () => {
    await run(`${ADMIN_EVENTS_PATH}/${chapter.id}`, { method: "DELETE" });
    setConfirming(false);
  };

  if (editing) {
    return (
      <ChapterForm
        stoneId={stoneId}
        type={chapter.type}
        chapter={chapter}
        onDone={() => setEditing(false)}
      />
    );
  }

  return (
    <div className={layout.actions}>
      <Button onClick={() => setEditing(true)}>Edit chapter</Button>
      <Button onClick={() => setConfirming(true)}>Remove chapter</Button>
      {error && <p role="alert">{error}</p>}
      {confirming && (
        <ConfirmDialog
          title="Remove this chapter?"
          message="The chapter and its photographs are deleted for good."
          confirmLabel="Remove chapter"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
};
