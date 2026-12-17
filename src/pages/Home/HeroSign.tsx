import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./HeroSign.module.css";

/** A wooden signpost on the trail that says the first runes are still being painted. */
export const HeroSign = () => (
  <section className={styles.sign} aria-labelledby="hero-sign-heading">
    <h2 id="hero-sign-heading" className={styles.heading}>
      The first runes are being painted
    </h2>
    <p className={classNames(typography.hand, styles.text)}>Come back soon to meet them.</p>
  </section>
);
