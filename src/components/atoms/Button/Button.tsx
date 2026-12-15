import { type ComponentPropsWithoutRef } from "react";

import styles from "./Button.module.css";

type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className">;

export const Button = ({ type = "button", ...props }: ButtonProps) => (
  <button className={styles.button} type={type} {...props} />
);
