import { type LabelProps } from "../NumberConcept";
import styles from "./Impression.module.css";

/** The number pressed into the page beneath the photograph, as if the stone had left it there. */
export const Impression = ({ number }: LabelProps) => (
  <span className={styles.number}>{number}</span>
);
