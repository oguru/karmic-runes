import { KarmaSymbol } from "@/components/atoms/KarmaSymbol/KarmaSymbol";

import styles from "./Stamp.module.css";

const WIDTH = 72;
const HEIGHT = 88;
const PITCH = 6;
const HOLE_RADIUS = 1.5;
const KARMA_TRANSFORM = "translate(34 55.2)";
const KARMA_RADIUS = 4.4;

const notches = (length: number, [dx, dy]: [number, number]) => {
  const count = Math.round(length / PITCH);
  const run = length / count / 2 - HOLE_RADIUS;
  const edge = (distance: number) => (dx === 0 ? `v${distance * dy}` : `h${distance * dx}`);
  const hole = `a${HOLE_RADIUS} ${HOLE_RADIUS} 0 0 0 ${2 * HOLE_RADIUS * dx} ${2 * HOLE_RADIUS * dy}`;

  return `${edge(run)}${hole}${edge(run)}`.repeat(count);
};

const PERFORATED_EDGE = [
  "M0 0",
  notches(WIDTH, [1, 0]),
  notches(HEIGHT, [0, 1]),
  notches(WIDTH, [-1, 0]),
  notches(HEIGHT, [0, -1]),
  "Z"
].join("");

/**
 * A postage stamp with a perforated edge: a small night scene with a pebble painted with the yin-yang on a hill.
 * Decorative only; it fills the width it is given.
 */
export const Stamp = () => (
  <svg
    className={styles.stamp}
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    aria-hidden="true"
    focusable="false"
  >
    <path className={styles.paper} d={PERFORATED_EDGE} />
    <rect className={styles.sky} x="7" y="7" width="58" height="62" rx="1.5" />
    <circle className={styles.star} cx="17" cy="16" r="0.9" />
    <circle className={styles.star} cx="29" cy="12" r="0.7" />
    <circle className={styles.star} cx="22" cy="28" r="0.7" />
    <circle className={styles.moon} cx="48" cy="24" r="7.5" />
    <circle className={styles.bite} cx="51.5" cy="21.5" r="6.5" />
    <path className={styles.farHill} d="M7 69V51C18 43 26 47 36 51s18 3 29-5v23z" />
    <path className={styles.nearHill} d="M7 69V59c13-6 25 0 35-1s17-3 23-1v12z" />
    <path
      className={styles.pebble}
      d="M25 57c.8-6.5 5-9 9.5-9s8.5 3 8.5 8c0 4.5-4 6.5-9 6.5s-10-1.5-9-5.5z"
    />
    <g transform={KARMA_TRANSFORM}>
      <KarmaSymbol
        radius={KARMA_RADIUS}
        lightClassName={styles.karmaLight}
        darkClassName={styles.karmaDark}
      />
    </g>
    <rect className={styles.frame} x="9.5" y="9.5" width="53" height="57" rx="1" />
    <text className={styles.value} x="8" y="80">
      1st
    </text>
    <text className={styles.title} x="64" y="80" textAnchor="end">
      RUNES
    </text>
  </svg>
);
