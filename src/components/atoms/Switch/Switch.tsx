import { type ComponentPropsWithoutRef } from "react";

import styles from "./Switch.module.css";

type SwitchProps = { label: string } & Omit<
  ComponentPropsWithoutRef<"input">,
  "className" | "type" | "role"
>;

export const Switch = ({ label, ...inputProps }: SwitchProps) => (
  <label className={styles.switch}>
    <input className={styles.input} type="checkbox" role="switch" {...inputProps} />
    {label}
  </label>
);
