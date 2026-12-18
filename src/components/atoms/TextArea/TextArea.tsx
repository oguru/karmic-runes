import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";
import { type GlyphName } from "@/models/glyphs/GlyphName";
import { type FieldSurface } from "@/models/ui/FieldSurface";

type TextAreaProps = {
  label: string;
  hint?: string;
  glyph?: GlyphName;
  surface?: FieldSurface;
} & Omit<ComponentPropsWithoutRef<"textarea">, "className" | "id">;

export const TextArea = ({ label, hint, glyph, surface, ...textareaProps }: TextAreaProps) => (
  <Field label={label} hint={hint} glyph={glyph} surface={surface}>
    {(control) => <textarea {...control} {...textareaProps} />}
  </Field>
);
