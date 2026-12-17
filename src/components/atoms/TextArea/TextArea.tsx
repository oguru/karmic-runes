import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";
import { type GlyphName } from "@/models/glyphs/GlyphName";

type TextAreaProps = {
  label: string;
  hint?: string;
  glyph?: GlyphName;
} & Omit<ComponentPropsWithoutRef<"textarea">, "className" | "id">;

export const TextArea = ({ label, hint, glyph, ...textareaProps }: TextAreaProps) => (
  <Field label={label} hint={hint} glyph={glyph}>
    {(control) => <textarea {...control} {...textareaProps} />}
  </Field>
);
