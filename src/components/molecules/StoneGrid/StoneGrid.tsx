import { type ReactNode } from "react";

import styles from "./StoneGrid.module.css";

type StoneGridProps = { children: ReactNode };

/**
 * The responsive grid of rune cards. Each child is a list item holding one card.
 */
export const StoneGrid = ({ children }: StoneGridProps) => (
  <ul className={styles.grid}>{children}</ul>
);
