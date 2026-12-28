import { type ReactNode } from "react";

import { HOW_IT_WORKS_SECTION_ID } from "@/constants/site";
import motion from "@/styles/motion.module.css";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./HowItWorks.module.css";
import { FindArt, LeaveArt, ScanArt } from "./StepArt";

type Step = { text: string; art: ReactNode };

const STEPS: Step[] = [
  { text: "Find a rune hidden somewhere near you and gain its blessing.", art: <FindArt /> },
  {
    text: "Visit its web address to read its story and share where you found it.",
    art: <ScanArt />
  },
  { text: "Leave it for the next person to find.", art: <LeaveArt /> }
];

export const HowItWorks = () => (
  <section
    id={HOW_IT_WORKS_SECTION_ID}
    className={styles.section}
    aria-labelledby="how-it-works-heading"
  >
    <h2 id="how-it-works-heading" className={styles.heading}>
      How it works
    </h2>
    <ol className={styles.steps}>
      {STEPS.map(({ text, art }, index) => (
        <li key={text} className={classNames(styles.step, motion.reveal)}>
          <div className={styles.picture}>{art}</div>
          <div className={styles.words}>
            <p className={classNames(typography.hand, styles.number)} aria-hidden="true">
              Step {index + 1}
            </p>
            <p className={styles.text}>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
