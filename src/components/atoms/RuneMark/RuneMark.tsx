import { KarmaSymbol } from "@/components/atoms/KarmaSymbol/KarmaSymbol";

import styles from "./RuneMark.module.css";

const MARK_CENTRE = 32;
const MARK_RADIUS = 27;

/** The Karmic Runes mark: a yin-yang, decorative only. */
export const RuneMark = () => (
  <svg className={styles.mark} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g transform={`translate(${MARK_CENTRE} ${MARK_CENTRE})`}>
      <KarmaSymbol radius={MARK_RADIUS} lightClassName={styles.light} darkClassName={styles.dark} />
    </g>
  </svg>
);
