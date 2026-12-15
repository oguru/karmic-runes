import { type ReactNode } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./StoneHeaderPanel.module.css";

type StoneHeaderPanelProps = {
  number: number | null;
  element: string | null;
  heading: ReactNode;
  tagline?: ReactNode;
  portrait?: ReactNode;
  badges?: ReactNode;
  floating?: boolean;
  children?: ReactNode;
};

/**
 * The night panel that opens a rune's page: number seal (a rune that was never published has no
 * number yet), heading, tagline, portrait and badges, glowing in the rune's element colour. The
 * portrait floats gently when `floating` is set.
 */
export const StoneHeaderPanel = ({
  number,
  element,
  heading,
  tagline,
  portrait,
  badges,
  floating = false,
  children
}: StoneHeaderPanelProps) => (
  <header
    className={classNames(
      styles.header,
      element && styles[`glow-${element}`],
      floating && styles.floating
    )}
  >
    <p className={styles.seal}>{number === null ? "Draft" : `No. ${number}`}</p>
    {heading}
    {tagline && <div className={styles.tagline}>{tagline}</div>}
    {portrait && <div className={styles.portrait}>{portrait}</div>}
    {badges && <div className={styles.badges}>{badges}</div>}
    {children}
  </header>
);
