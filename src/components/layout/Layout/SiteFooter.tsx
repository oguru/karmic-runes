import { Link } from "react-router";

import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Horizon } from "@/components/atoms/Horizon/Horizon";
import { RuneMark } from "@/components/atoms/RuneMark/RuneMark";
import targets from "@/styles/targets.module.css";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./SiteFooter.module.css";

export const SiteFooter = () => (
  <footer className={styles.footer}>
    <Horizon />
    <div className={styles.ground}>
      <div className={styles.body}>
        <RuneMark />
        <p className={classNames(styles.tagline, typography.hand)}>
          Painted by hand. Left for you to find.
        </p>
        <p className={styles.links}>
          <Link className={targets.tapTarget} to="/about" viewTransition>
            About and privacy
          </Link>
        </p>
      </div>
      <Fireflies />
    </div>
  </footer>
);
