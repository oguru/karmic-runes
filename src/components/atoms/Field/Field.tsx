import { type ReactNode, useId } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { type GlyphName } from "@/models/glyphs/GlyphName";
import { type FieldSurface } from "@/models/ui/FieldSurface";
import { classNames } from "@/utils/view/classNames";

import styles from "./Field.module.css";

type ControlProps = { id: string; className: string; "aria-describedby": string | undefined };

type FieldProps = {
  label: string;
  hint?: ReactNode;
  hideLabel?: boolean;
  glyph?: GlyphName;
  surface?: FieldSurface;
  children: (control: ControlProps) => ReactNode;
};

/**
 * A labelled form control, with a small drawn icon before the label if `glyph` is set. The control
 * itself is rendered by `children`, which receives the props that tie it to the label and hint.
 * The `ruled` surface is for fields written straight onto paper: a handwritten label, and a line
 * to write on instead of a box.
 */
export const Field = ({
  label,
  hint,
  hideLabel = false,
  glyph,
  surface = "boxed",
  children
}: FieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className={classNames(styles.field, surface === "ruled" && styles.ruled)}>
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
