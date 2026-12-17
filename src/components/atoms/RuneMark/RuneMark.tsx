import styles from "./RuneMark.module.css";

/** The Karmic Runes mark: a painted pebble with its rune, decorative only. */
export const RuneMark = () => (
  <svg className={styles.mark} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path
      className={styles.stone}
      d="M31 6.5c14-.5 25.5 8.5 25 24.5-.5 14.5-10 26-25 26.5S6.5 46 7.5 31C8.5 16 18 7 31 6.5z"
    />
    <path
      className={styles.shade}
      d="M15 43c4 7 10 11 17 11 9 0 16-5 19-13-5 5-12 7-20 6-6-.5-12-1.5-16-4z"
    />
    <path className={styles.rune} d="M32 19v26M32 28l9-9M32 37l9-9" />
    <circle className={styles.spark} cx="51" cy="12" r="3" />
  </svg>
);
