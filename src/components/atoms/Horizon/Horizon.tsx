import styles from "./Horizon.module.css";

/**
 * Two rolling hills that run the full width of a section edge, decorative only. The parent colours
 * them with `--horizon-back` and `--horizon-front`, so the same hills can rise from either side.
 */
export const Horizon = () => (
  <svg
    className={styles.horizon}
    viewBox="0 0 1440 200"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    focusable="false"
  >
    <path
      className={styles.back}
      d="M0 96C180 40 330 52 520 92S850 130 1040 78 1330 38 1440 80V200H0z"
    />
    <path
      className={styles.front}
      d="M0 132C140 100 280 96 430 122S720 160 930 124 1250 96 1440 126V200H0z"
    />
  </svg>
);
