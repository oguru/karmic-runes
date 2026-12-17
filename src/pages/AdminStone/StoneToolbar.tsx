import { useState } from "react";
import { Link, useNavigate } from "react-router";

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
import { getAdminStoneTitle } from "@/utils/view/stones";

import styles from "./AdminStone.module.css";

type StoneToolbarProps = { stone: AdminStone; fields: AdminStoneFields; dirty: boolean };

/**
 * The editor's controls: the rune's state, Save, the visibility changes it may make now, and
 * deleting a draft.
 */
export const StoneToolbar = ({ stone, fields, dirty }: StoneToolbarProps) => {
  const { run, busy, error } = useAdminAction();
  const navigate = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const stonePath = `${ADMIN_STONES_PATH}/${stone.id}`;
  const isNeverPublished = stone.visibility === "draft" && stone.number === null;
  const missing = stone.missingForPublishing.map((item) => PUBLISH_REQUIREMENT_LABELS[item]);

  const changeVisibility = (visibility: StoneVisibility) =>
    run(`${stonePath}/visibility`, { method: "PUT", body: { visibility } });

  const remove = async () => {
    const response = await run(stonePath, { method: "DELETE" }, { refresh: false });

    if (response) navigate(ADMIN_PAGE_PATH);
  };

  return (
    <section className={styles.toolbar} aria-label="Rune controls">
      <h1>Editing {getAdminStoneTitle(stone)}</h1>
      <p>
        {VISIBILITY_LABELS[stone.visibility]}
        {dirty && " · Unsaved changes"}
      </p>
      <div className={layout.actions}>
        <Button
          onClick={() => run(stonePath, { method: "PUT", body: fields })}
          disabled={busy || !dirty}
        >
          Save changes
        </Button>
        {VISIBILITY_TRANSITIONS[stone.visibility].map(({ to, label }) => (
          <Button
            key={to}
            onClick={() => changeVisibility(to)}
            disabled={busy || dirty || (to === "published" && missing.length > 0)}
          >
            {label}
          </Button>
        ))}
        {isNeverPublished && (
          <Button onClick={() => setConfirmingDelete(true)} disabled={busy}>
            Delete this draft
          </Button>
        )}
        {stone.number !== null && stone.visibility !== "draft" && (
          <Link className={targets.tapTarget} to={`/${stone.number}`}>
            View public page
          </Link>
        )}
      </div>
      {dirty && <p>Save your changes before changing whether the rune is shown.</p>}
      {stone.visibility !== "published" && missing.length > 0 && (
        <p>To publish, this rune needs {missing.join(", ")}.</p>
      )}
      {error && <p role="alert">{error}</p>}
      {confirmingDelete && (
        <ConfirmDialog
          title="Delete this draft?"
          message="The rune, its chapters and its photographs are deleted for good."
          confirmLabel="Delete draft"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </section>
  );
};
