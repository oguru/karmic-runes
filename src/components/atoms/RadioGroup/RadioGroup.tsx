import { type ReactNode } from "react";

import styles from "./RadioGroup.module.css";

type RadioGroupProps<Value extends string> = {
  legend: string;
  name: string;
  options: { value: Value; label: ReactNode }[];
  value: Value | null;
  onChange: (value: Value) => void;
  required?: boolean;
  disabled?: boolean;
  inline?: boolean;
};

/**
 * A set of native radio buttons under one legend, stacked or, with `inline`, side by side as far as
 * they fit. `value` is null until one is chosen.
 */
export const RadioGroup = <Value extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  required = false,
  disabled = false,
  inline = false
}: RadioGroupProps<Value>) => (
  <fieldset className={styles.group} data-inline={inline || undefined}>
    <legend className={styles.legend}>{legend}</legend>
    {options.map((option) => (
      <label key={option.value} className={styles.option}>
        <input
          className={styles.input}
          type="radio"
          name={name}
          value={option.value}
          checked={value === option.value}
          required={required}
          disabled={disabled}
          onChange={() => onChange(option.value)}
        />
        {option.label}
      </label>
    ))}
  </fieldset>
);
