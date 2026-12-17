import { type ReactNode } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./StoneHeaderPanel.module.css";

type StoneHeaderPanelProps = {
  number: number | null;
  heading: ReactNode;
  tagline?: ReactNode;
  portrait?: ReactNode;
  floating?: boolean;
  children?: ReactNode;
};

/**
 * The night panel that opens a rune's page: number seal (a rune that was never published has no
 * number yet), heading, tagline and portrait. The portrait floats gently when `floating` is set.
 */
export const StoneHeaderPanel = ({
  number,
  heading,
  tagline,
  portrait,
  floating = false,
  children
}: StoneHeaderPanelProps) => (
  <header className={classNames(styles.header, floating && styles.floating)}>
    <p className={styles.seal}>{number === null ? "Draft" : `No. ${number}`}</p>
    {heading}
    {tagline && <div className={styles.tagline}>{tagline}</div>}
    {portrait && <div className={styles.portrait}>{portrait}</div>}
    {children}
  </header>
);
