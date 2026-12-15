import { type ReactNode, useId } from "react";

import styles from "./Field.module.css";

type ControlProps = { id: string; className: string; "aria-describedby": string | undefined };

type FieldProps = {
  label: string;
  hint?: string;
  hideLabel?: boolean;
  children: (control: ControlProps) => ReactNode;
};

/**
 * A labelled form control. The control itself is rendered by `children`, which receives the props
 * that tie it to the label and hint.
 */
export const Field = ({ label, hint, hideLabel = false, children }: FieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className={styles.field}>
      <label className={hideLabel ? styles.hidden : styles.label} htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        className: styles.control,
        "aria-describedby": hint ? hintId : undefined
      })}
      {hint && (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
};
