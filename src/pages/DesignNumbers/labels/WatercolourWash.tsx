import { type LabelProps } from "../NumberConcept";
import styles from "./WatercolourWash.module.css";

const BLOB =
  "M 14 46 C 8 24, 34 8, 62 12 C 92 14, 114 30, 108 54 C 103 76, 76 84, 50 80 C 28 77, 17 66, 14 46 Z";

/** A loose wash of watercolour behind the photograph's corner, the number written over it. */
export const WatercolourWash = ({ number, pebble }: LabelProps) => (
  <span className={styles.wash} data-tone={pebble}>
    <svg
      className={styles.paint}
      viewBox="0 0 120 90"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={BLOB} filter="url(#dn-wash)" />
    </svg>
    <span className={styles.number}>No. {number}</span>
  </span>
);
