import { Link } from "react-router";

import { Envelope } from "@/components/atoms/Envelope/Envelope";
import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Horizon } from "@/components/atoms/Horizon/Horizon";
import { RuneMark } from "@/components/atoms/RuneMark/RuneMark";
import { Stamp } from "@/components/atoms/Stamp/Stamp";
import { CONTACT_PATH, PRIVACY_PATH } from "@/constants/site";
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
        <Link className={styles.mail} to={`/${CONTACT_PATH}`} viewTransition>
          <div className={styles.mailArt}>
            <Envelope stamp={<Stamp />} />
          </div>
          <span className={classNames(styles.mailText, typography.hand)}>
            Send me a little note
          </span>
        </Link>
        <p className={styles.links}>
          <Link className={targets.tapTarget} to="/about" viewTransition>
            About
          </Link>
          <Link className={targets.tapTarget} to={`/${PRIVACY_PATH}`} viewTransition>
            Privacy policy
          </Link>
        </p>
      </div>
      <Fireflies />
    </div>
  </footer>
);
