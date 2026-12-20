import { classNames } from "@/utils/view/classNames";

import styles from "./Seal.module.css";

type SealProps = {
  number: number | null;
  size?: "small" | "medium" | "large";
  pinned?: boolean;
};

/**
 * A wax seal stamped with a rune's number, or "Draft" for a rune that has no number yet. The
 * earlier design for a rune's number on its photograph, kept for comparison on the design page
 * (`NumberTape` is the live one): `size` picks how big, and a parent can set `--seal-size` to scale
 * it to its surroundings. `pinned` hangs it off the top-left corner of the nearest positioned
 * ancestor, which is the photograph it belongs to.
 */
export const Seal = ({ number, size = "large", pinned = false }: SealProps) => (
  <p
    className={classNames(styles.seal, styles[size], pinned && styles.pinned)}
    data-digits={number === null ? undefined : String(number).length}
  >
    <span className={styles.wax} aria-hidden="true" />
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
