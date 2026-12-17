import { type ReactNode } from "react";

import styles from "./StoneGrid.module.css";

type StoneGridProps = {
  children: ReactNode;
  staggered?: boolean;
};

/**
 * The responsive grid of rune cards. Each child is a list item holding one card. A `staggered` grid
 * sets the cards at alternating heights, like stones along a path.
 */
export const StoneGrid = ({ children, staggered = false }: StoneGridProps) => (
  <ul className={styles.grid} data-staggered={staggered || undefined}>
    {children}
  </ul>
);
