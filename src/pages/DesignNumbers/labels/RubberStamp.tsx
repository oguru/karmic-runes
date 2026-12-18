import { type LabelProps } from "../NumberConcept";
import styles from "./RubberStamp.module.css";

/** An ink stamp pressed on the page at the photograph's corner, a little uneven, as stamps are. */
export const RubberStamp = ({ number }: LabelProps) => (
  <span className={styles.stamp}>
    <span className={styles.prefix}>No.</span>
    <span className={styles.numeral}>{number}</span>
  </span>
);
