import { type CSSProperties } from "react";

import { classNames } from "@/utils/view/classNames";
import { formatRuneNumber } from "@/utils/view/stones";

import styles from "./NumberTape.module.css";

type NumberTapeProps = {
  number: number | null;
  pinned?: boolean;
  compact?: boolean;
};

type NumberTapeStyle = CSSProperties & { "--digits": number };

/**
 * A strip of masking tape with a rune's number written on it in marker pen, or "Draft" for a rune
 * that has no number yet. The one way a rune's number is shown on its photograph. `pinned` lays it
 * across the top-left corner of the nearest positioned ancestor, which is the photograph it belongs
 * to, and sizes it from that photograph's width; `compact` sets it larger against a small
 * photograph so the number stays readable. Unpinned, it is a plain strip in the flow of the page.
 */
export const NumberTape = ({ number, pinned = false, compact = false }: NumberTapeProps) => {
  const style: NumberTapeStyle = { "--digits": number === null ? 1 : String(number).length };
  const tape = (
    <p
      className={classNames(styles.tape, pinned && styles.pinned, compact && styles.compact)}
      style={style}
    >
      <span className={styles.strip} aria-hidden="true" />
      <span className={styles.number}>{number === null ? "Draft" : formatRuneNumber(number)}</span>
    </p>
  );

  return pinned ? <div className={styles.layer}>{tape}</div> : tape;
};
