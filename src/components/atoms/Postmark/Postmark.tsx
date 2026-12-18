import { useId } from "react";

import styles from "./Postmark.module.css";

type PostmarkProps = { date: string };

const WAVE_ROWS = [22, 34, 46, 58];

/**
 * An inked postmark: a ring of lettering around a date, with wavy cancelling lines running off to
 * one side. Decorative only; it fills the width it is given.
 */
export const Postmark = ({ date }: PostmarkProps) => {
  const ringId = useId();

  return (
    <svg className={styles.postmark} viewBox="0 0 160 80" aria-hidden="true" focusable="false">
      <defs>
        <path id={ringId} d="M10 40a30 30 0 1 1 60 0a30 30 0 1 1-60 0" />
      </defs>
      <path
        className={styles.ring}
        d="M40 3.5C60 2.5 77 20 76.5 40.5 76 60 59.5 77 39.5 76.5 20 76 3.5 60 4 39.5 4.5 20 20 4 40 3.5z"
      />
      <circle className={styles.thin} cx="40" cy="40" r="25" />
      <text className={styles.lettering}>
        <textPath href={`#${ringId}`} textLength="186" lengthAdjust="spacing">
          KARMIC RUNES · HAND PAINTED ·
        </textPath>
      </text>
      <text className={styles.date} x="40" y="44" textAnchor="middle">
        {date}
      </text>
      {WAVE_ROWS.map((row) => (
        <path
          key={row}
          className={styles.wave}
          d={`M80 ${row}q6.5-5 13 0t13 0 13 0 13 0 13 0 13 0`}
        />
      ))}
    </svg>
  );
};
