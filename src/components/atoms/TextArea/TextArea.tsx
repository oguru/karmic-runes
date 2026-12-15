import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";

type TextAreaProps = {
  label: string;
  hint?: string;
} & Omit<ComponentPropsWithoutRef<"textarea">, "className" | "id">;

export const TextArea = ({ label, hint, ...textareaProps }: TextAreaProps) => (
  <Field label={label} hint={hint}>
    {(control) => <textarea {...control} {...textareaProps} />}
  </Field>
);
