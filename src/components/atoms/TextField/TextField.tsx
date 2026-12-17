import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";
import { type GlyphName } from "@/models/glyphs/GlyphName";

type TextFieldProps = {
  label: string;
  hint?: string;
  hideLabel?: boolean;
  glyph?: GlyphName;
} & Omit<ComponentPropsWithoutRef<"input">, "className" | "id">;

export const TextField = ({ label, hint, hideLabel, glyph, ...inputProps }: TextFieldProps) => (
  <Field label={label} hint={hint} hideLabel={hideLabel} glyph={glyph}>
    {(control) => <input {...control} {...inputProps} />}
  </Field>
);
