import { type LabelProps } from "../NumberConcept";
import styles from "./TuckedScrap.module.css";

/** A torn scrap of notebook paper slid under the photograph's corner, the number written on it in pen. */
export const TuckedScrap = ({ number }: LabelProps) => (
  <span className={styles.scrap}>
    <span className={styles.fibre} />
    <span className={styles.sheet} />
    <span className={styles.number}>No. {number}</span>
  </span>
);
