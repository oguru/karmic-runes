import styles from "./Seal.module.css";

type SealProps = { number: number | null };

/** A wax seal stamped with a rune's number, or "Draft" for a rune that has no number yet. */
export const Seal = ({ number }: SealProps) => (
  <p className={styles.seal} data-digits={number === null ? undefined : String(number).length}>
    {number === null ? (
      "Draft"
    ) : (
      <>
        <span className={styles.prefix}>No.</span>
        <span className={styles.number}>{number}</span>
      </>
    )}
  </p>
);
