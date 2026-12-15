import { type ReactNode } from "react";

import motion from "@/styles/motion.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./StoneSection.module.css";

type StoneSectionProps = {
  headingId: string;
  heading: string;
  children: ReactNode;
};

export const StoneSection = ({ headingId, heading, children }: StoneSectionProps) => (
  <section className={classNames(styles.section, motion.reveal)} aria-labelledby={headingId}>
    <h2 id={headingId}>{heading}</h2>
    {children}
  </section>
);
