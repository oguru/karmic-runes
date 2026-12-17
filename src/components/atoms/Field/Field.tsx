import { type ReactNode, useId } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { type GlyphName } from "@/models/glyphs/GlyphName";

import styles from "./Field.module.css";

type ControlProps = { id: string; className: string; "aria-describedby": string | undefined };

type FieldProps = {
  label: string;
  hint?: string;
  hideLabel?: boolean;
  glyph?: GlyphName;
  children: (control: ControlProps) => ReactNode;
};

/**
 * A labelled form control, with a small drawn icon before the label if `glyph` is set. The control
 * itself is rendered by `children`, which receives the props that tie it to the label and hint.
 */
export const Field = ({ label, hint, hideLabel = false, glyph, children }: FieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className={styles.field}>
      <label className={hideLabel ? styles.hidden : styles.label} htmlFor={id}>
        {glyph && <Glyph name={glyph} />}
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
