import { getStars } from "./getStars";
import styles from "./Starfield.module.css";

type StarfieldProps = { count: number; seed: number };

/** A scatter of stars for night skies, random but the same on every visit. Decorative only. */
export const Starfield = ({ count, seed }: StarfieldProps) => (
  <svg className={styles.starfield} aria-hidden="true" focusable="false">
    {getStars(count, seed).map(({ x, y, radius, opacity, warm, behaviour, phase }, index) => (
      <circle
        key={index}
        className={styles.star}
        cx={`${x}%`}
        cy={`${y}%`}
        r={radius}
        fillOpacity={opacity}
        data-warm={warm || undefined}
        data-behaviour={behaviour}
        data-phase={phase}
      />
    ))}
  </svg>
);
