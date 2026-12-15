import { type ComponentPropsWithoutRef } from "react";

import { Field } from "@/components/atoms/Field/Field";

type SelectProps = {
  label: string;
  options: readonly { value: string; label: string }[];
  emptyLabel: string;
} & Omit<ComponentPropsWithoutRef<"select">, "className" | "id" | "children">;

export const Select = ({ label, options, emptyLabel, ...selectProps }: SelectProps) => (
  <Field label={label}>
    {(control) => (
      <select {...control} {...selectProps}>
        <option value="">{emptyLabel}</option>
        {options.map(({ value, label: optionLabel }) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    )}
  </Field>
);
