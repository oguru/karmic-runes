import { type ReactNode } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./StoneHeaderPanel.module.css";

type StoneHeaderPanelProps = {
  id: number;
  element: string | null;
  heading: ReactNode;
  tagline?: ReactNode;
  portrait?: ReactNode;
  badges?: ReactNode;
  children?: ReactNode;
};

/**
 * The night panel that opens a rune's page: number seal, heading, tagline, portrait and badges,
 * glowing in the rune's element colour.
 */
export const StoneHeaderPanel = ({
  id,
  element,
  heading,
  tagline,
  portrait,
  badges,
  children
}: StoneHeaderPanelProps) => (
  <header className={classNames(styles.header, element && styles[`glow-${element}`])}>
    <p className={styles.seal}>No. {id}</p>
    {heading}
    {tagline && <div className={styles.tagline}>{tagline}</div>}
    {portrait && <div className={styles.portrait}>{portrait}</div>}
    {badges && <div className={styles.badges}>{badges}</div>}
    {children}
  </header>
);
