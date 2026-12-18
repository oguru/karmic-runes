import { type LabelProps } from "../NumberConcept";
import styles from "./PaintedPebble.module.css";

/** A small companion pebble resting by the stone, the number painted on it in white. */
export const PaintedPebble = ({ number, pebble }: LabelProps) => (
  <span className={styles.pebble} data-tone={pebble}>
    <span className={styles.paint}>{number}</span>
  </span>
);
