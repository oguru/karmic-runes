import { type LabelProps } from "../NumberConcept";
import { CISTERCIAN_HEIGHT, CISTERCIAN_WIDTH, getCistercianPath } from "./cistercian";
import styles from "./CistercianSigil.module.css";

/** The number as a Cistercian numeral, a single stemmed mark like a bind-rune, with the digits beside it. */
export const CistercianSigil = ({ number }: LabelProps) => (
  <span className={styles.sigil}>
    <svg
      className={styles.glyph}
      viewBox={`0 0 ${CISTERCIAN_WIDTH} ${CISTERCIAN_HEIGHT}`}
      aria-hidden="true"
    >
      <path d={getCistercianPath(number)} />
    </svg>
    <span className={styles.number}>{number}</span>
  </span>
);
