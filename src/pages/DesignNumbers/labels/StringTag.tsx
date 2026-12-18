import { type LabelProps } from "../NumberConcept";
import styles from "./StringTag.module.css";

const CORD_LOOP = "M 30 15 C 27 3, 19 -5, 11 -2 C 3 1, 6 13, 16 10";
const CORD_TAIL = "M 31 15 C 37 3, 50 -3, 58 3 C 64 8, 58 15, 52 10";

/** A manila hang tag with its twine trailing from the eyelet, the number printed on it. */
export const StringTag = ({ number }: LabelProps) => (
  <span className={styles.box}>
    <span className={styles.tag}>
      <span className={styles.body} />
      <span className={styles.print}>
        <span className={styles.prefix}>No.</span>
        <span className={styles.numeral}>{number}</span>
      </span>
    </span>
    <svg className={styles.cord} viewBox="0 0 60 90" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="30" cy="15" r="3.2" className={styles.hole} />
      {[CORD_LOOP, CORD_TAIL].map((path) => (
        <g key={path}>
          <path d={path} className={styles.shade} />
          <path d={path} className={styles.twine} />
          <path d={path} className={styles.twist} />
        </g>
      ))}
    </svg>
  </span>
);
