import { type LabelProps } from "../NumberConcept";
import styles from "./MarginNote.module.css";

/** A line of handwriting below the photograph with a dotted leader curling up to the stone, like a field note. */
export const MarginNote = ({ number }: LabelProps) => (
  <span className={styles.note}>
    <span className={styles.text}>No. {number}</span>
    <svg className={styles.leader} viewBox="0 0 50 40" aria-hidden="true">
      <path d="M 2 30 C 16 34, 32 28, 41 12" className={styles.dots} />
      <path d="M 34 14 L 41 10 L 44 19" className={styles.head} />
    </svg>
  </span>
);
