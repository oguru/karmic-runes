import { type LabelProps } from "../NumberConcept";
import styles from "./MaskingTape.module.css";

/** A strip of masking tape across the photograph's corner, the number written on it in marker pen. */
export const MaskingTape = ({ number }: LabelProps) => (
  <span className={styles.tape}>
    <span className={styles.strip} />
    <span className={styles.number}>No. {number}</span>
  </span>
);
