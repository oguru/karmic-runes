import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";

type TextFieldProps = {
  label: string;
  hint?: string;
  hideLabel?: boolean;
} & Omit<ComponentPropsWithoutRef<"input">, "className" | "id">;

export const TextField = ({ label, hint, hideLabel, ...inputProps }: TextFieldProps) => (
  <Field label={label} hint={hint} hideLabel={hideLabel}>
    {(control) => <input {...control} {...inputProps} />}
  </Field>
);
