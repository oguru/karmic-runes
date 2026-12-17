import { type ReactNode, useEffect, useId, useRef } from "react";

import layout from "@/styles/layout.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./Dialog.module.css";

type DialogProps = {
  title: string;
  actions: ReactNode;
  onCancel: () => void;
  children?: ReactNode;
};

/**
 * A modal dialog under a title, with its actions along the bottom. It is open for as long as it is
 * rendered; Escape calls `onCancel`, which should stop rendering it.
 */
export const Dialog = ({ title, actions, onCancel, children }: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
      <div className={classNames(layout.actions, styles.actions)}>{actions}</div>
    </dialog>
  );
};
