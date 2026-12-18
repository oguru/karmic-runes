import { CONTACT_COPY } from "@/constants/contact";
import { classNames } from "@/utils/view/classNames";

import styles from "./ContactHeading.module.css";

type ContactHeadingProps = { className?: string };

/**
 * The contact page's title with a hand-drawn underline, and its welcome. Its colours come from
 * where it sits, and `--scribble-colour` recolours the underline.
 */
export const ContactHeading = ({ className }: ContactHeadingProps) => (
  <header className={classNames(styles.heading, className)}>
    <h1>{CONTACT_COPY.heading}</h1>
    <p className={styles.lead}>{CONTACT_COPY.intro}</p>
  </header>
);
