import { type ComponentPropsWithoutRef, type ReactNode } from "react";

import { Field } from "@/components/atoms/Field/Field";
import { type GlyphName } from "@/models/glyphs/GlyphName";
import { type FieldSurface } from "@/models/ui/FieldSurface";

type TextFieldProps = {
  label: string;
  hint?: ReactNode;
  hideLabel?: boolean;
  glyph?: GlyphName;
  surface?: FieldSurface;
} & Omit<ComponentPropsWithoutRef<"input">, "className" | "id">;

export const TextField = ({
  label,
  hint,
  hideLabel,
  glyph,
  surface,
  ...inputProps
}: TextFieldProps) => (
  <Field label={label} hint={hint} hideLabel={hideLabel} glyph={glyph} surface={surface}>
    {(control) => <input {...control} {...inputProps} />}
  </Field>
);
