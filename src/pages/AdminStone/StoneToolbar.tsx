import { useId, useRef, useState } from "react";
import { Link, useNavigate, useRevalidator } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { ADMIN_PAGE_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import {
  PUBLISH_REQUIREMENT_LABELS,
  VISIBILITY_LABELS,
  VISIBILITY_TRANSITIONS
} from "@/constants/stones";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type AdminStone } from "@/models/stones/AdminStone";
import { type AdminStoneFields } from "@/models/stones/AdminStoneFields";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";
import layout from "@/styles/layout.module.css";
import targets from "@/styles/targets.module.css";
import { replacePhoto, uploadPhoto } from "@/utils/api/adminPhotos";
import { type ChosenPhoto } from "@/utils/photos/ChosenPhoto";
import { cropPhoto } from "@/utils/photos/cropPhoto";
import { getPhotoProblemMessage } from "@/utils/photos/getPhotoProblemMessage";
import { getAdminStoneTitle } from "@/utils/view/stones";

import styles from "./AdminStone.module.css";
import { getMissingPublishRequirements, getStoneFieldProblems } from "./stoneProblems";

type StoneToolbarProps = {
  stone: AdminStone;
  fields: AdminStoneFields;
  fieldsChanged: boolean;
  portrait: ChosenPhoto;
  portraitAspect: number;
};

/**
 * The editor's controls: the rune's state, Save, the visibility changes it may make now, and
 * deleting the rune. Save sends the changed fields and any portrait chosen but not yet sent; so
 * does publishing or reinstating, so those never wait for a separate save. What would stop one of
 * them is shown as the rune is edited, and pressing it then moves focus to that message.
 */
export const StoneToolbar = ({
  stone,
  fields,
  fieldsChanged,
  portrait,
  portraitAspect
}: StoneToolbarProps) => {
  const { run, busy: acting, error } = useAdminAction();
  const { revalidate } = useRevalidator();
  const navigate = useNavigate();
  const problemsId = useId();
  const problems = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [photoProblem, setPhotoProblem] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const stonePath = `${ADMIN_STONES_PATH}/${stone.id}`;
  const isLive = stone.visibility !== "draft";
  const busy = saving || acting;
  const hasChanges = fieldsChanged || portrait.photo !== null;
  const fieldProblems = getStoneFieldProblems(fields);
  const missing = getMissingPublishRequirements(stone, fields, portrait.photo !== null).map(
    (item) => PUBLISH_REQUIREMENT_LABELS[item]
  );
  const failure = photoProblem ?? error;

  const savesChanges = (visibility: StoneVisibility | null) =>
    visibility === null || visibility === "published";

  const isBlocked = (visibility: StoneVisibility | null) =>
    (savesChanges(visibility) && fieldProblems.length > 0) ||
    (visibility === "published" && missing.length > 0);

  const savePortrait = async () => {
    const { photo, crop, choose } = portrait;

    if (!photo || !crop) return true;

    try {
      const cropped = await cropPhoto(photo, crop, portraitAspect);
      const uploadPath = `${stonePath}/images`;
      const [current] = stone.portraits;
      const saved = current
        ? await replacePhoto(run, {
            uploadPath,
            images: stone.portraits,
            replaced: current,
            photo: cropped,
            refresh: false
          })
        : (await uploadPhoto(run, uploadPath, cropped, false)) !== null;

      if (saved) choose(null);

      return saved;
    } catch (problem) {
      setPhotoProblem(getPhotoProblemMessage(problem));

      return false;
    }
  };

  const saveChanges = async () => {
    if (fieldsChanged) {
      const saved = await run(stonePath, { method: "PUT", body: fields }, { refresh: false });

      if (!saved) return false;
    }

    return savePortrait();
  };

  const apply = async (visibility: StoneVisibility | null) => {
    if (isBlocked(visibility)) {
      problems.current?.focus();

      return;
    }

    setPhotoProblem(null);
    setSaving(true);

    try {
      if (savesChanges(visibility) && !(await saveChanges())) return;

      if (visibility) {
        await run(
          `${stonePath}/visibility`,
          { method: "PUT", body: { visibility } },
          { refresh: false }
        );
      }
    } finally {
      await revalidate();
      setSaving(false);
    }
  };

  const remove = async () => {
    const response = await run(stonePath, { method: "DELETE" }, { refresh: false });

    if (response) navigate(ADMIN_PAGE_PATH);
  };

  return (
    <section className={styles.toolbar} aria-label="Rune controls">
      <h1>Editing {getAdminStoneTitle(stone)}</h1>
      <p>
        {VISIBILITY_LABELS[stone.visibility]}
        {hasChanges && " · Unsaved changes"}
      </p>
      <div className={layout.actions}>
        <Button
          onClick={() => apply(null)}
          disabled={busy || !hasChanges}
          aria-describedby={isBlocked(null) ? problemsId : undefined}
        >
          Save changes
        </Button>
        {VISIBILITY_TRANSITIONS[stone.visibility].map(({ to, label }) => (
          <Button
            key={to}
            onClick={() => apply(to)}
            disabled={busy}
            aria-describedby={isBlocked(to) ? problemsId : undefined}
          >
            {label}
          </Button>
        ))}
        <Button onClick={() => setConfirmingDelete(true)} disabled={busy}>
          Delete this rune
        </Button>
        {stone.number !== null && isLive && (
          <Link className={targets.tapTarget} to={`/${stone.number}`}>
            View public page
          </Link>
        )}
      </div>
      <div
        ref={problems}
        id={problemsId}
        className={styles.problems}
        tabIndex={-1}
        aria-live="polite"
      >
        {fieldProblems.map((problem) => (
          <p key={problem}>{problem}</p>
        ))}
        {stone.visibility !== "published" && missing.length > 0 && (
          <p>To publish, this rune needs {missing.join(", ")}.</p>
        )}
      </div>
      {failure && <p role="alert">{failure}</p>}
      {confirmingDelete && (
        <ConfirmDialog
          title="Delete this rune?"
          message={`The rune, its chapters and its photographs are deleted for good${
            isLive && stone.number !== null
              ? `, its page at /${stone.number} stops working and the number can be chosen again`
              : ""
          }.`}
          confirmLabel="Delete rune"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </section>
  );
};
