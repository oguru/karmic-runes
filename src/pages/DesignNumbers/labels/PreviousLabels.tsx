import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { formatRuneNumber } from "@/utils/view/stones";

import { type HeroTagProps, type LabelProps } from "../NumberConcept";
import styles from "./PreviousLabels.module.css";

/** The number as it was before the shared seal: a paper tag in the grid, a pebble seal on a rune's page. */
export const PreviousLabel = ({ number, context }: LabelProps) => {
  if (context === "hero") return null;

  if (context === "header") {
    return (
      <p className={styles.seal} data-digits={String(number).length}>
        <span className={styles.prefix}>No.</span>
        <span className={styles.number}>{number}</span>
      </p>
    );
  }

  return (
    <span className={classNames(typography.hand, styles.tag)}>{formatRuneNumber(number)}</span>
  );
};

/** The hero's old paper tag, with the number on a line of its own above the name. */
export const PreviousHeroTag = ({ number, name }: HeroTagProps) => (
  <span className={styles.heroTag}>
    <span className={classNames(typography.hand, styles.heroNumber)}>
      {formatRuneNumber(number)}
    </span>
    <span className={styles.heroName}>{name}</span>
  </span>
);
