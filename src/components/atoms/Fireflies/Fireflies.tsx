import styles from "./Fireflies.module.css";

const FIREFLY_COUNT = 9;

/** Drifting points of lantern light for night scenes, decorative only. */
export const Fireflies = () => (
  <div className={styles.fireflies} aria-hidden="true">
    {Array.from({ length: FIREFLY_COUNT }, (_, index) => (
      <span key={index} className={styles.firefly} />
    ))}
  </div>
);
