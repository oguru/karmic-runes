import { type ReactNode } from "react";

import styles from "./StoneSection.module.css";

type StoneSectionProps = {
  headingId: string;
  heading: string;
  children: ReactNode;
};

export const StoneSection = ({ headingId, heading, children }: StoneSectionProps) => (
  <section className={styles.section} aria-labelledby={headingId}>
    <h2 id={headingId}>{heading}</h2>
    {children}
  </section>
);
