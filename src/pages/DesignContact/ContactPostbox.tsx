import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Horizon } from "@/components/atoms/Horizon/Horizon";
import { ContactHeading } from "@/components/molecules/ContactHeading/ContactHeading";
import { ContactForm } from "@/components/organisms/ContactForm/ContactForm";
import { type ContactLayoutProps } from "@/models/contact/ContactLayoutProps";
import motion from "@/styles/motion.module.css";
import paper from "@/styles/paper.module.css";
import tape from "@/styles/tape.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./ContactPostbox.module.css";
import { Postbox } from "./Postbox";

/**
 * The contact page as a note written on the paper of the page, laid over a window onto a night
 * landscape where a little postbox stands. Sending folds the note small and sends it up into the
 * postbox's slot; the flag stands up, the lantern glows and the window closes over the words.
 */
export const ContactPostbox = ({ submission, verification, runeNumber }: ContactLayoutProps) => (
  <ContactForm
    className={styles.page}
    classes={{ sent: classNames(styles.sent, motion.rise), privacy: styles.privacy }}
    submission={submission}
    verification={verification}
    runeNumber={runeNumber}
  >
    {(parts, status) => (
      <div className={styles.scene} data-status={status}>
        <ContactHeading className={styles.heading} />
        <div className={styles.night}>
          <span className={styles.moon} />
          <Fireflies />
          <div className={styles.hills}>
            <Horizon />
          </div>
          <div className={styles.postbox}>
            <Postbox posted={status === "sent"} />
          </div>
          {parts.sent}
        </div>
        <div className={styles.desk}>
          <div className={styles.slot}>
            <div className={classNames(styles.note, paper.shadowed, tape.taped)}>
              <div className={classNames(styles.sheet, paper.wobbly)} inert={status === "sent"}>
                <div className={styles.who}>
                  {parts.name}
                  {parts.email}
                </div>
                {parts.message}
                <div className={styles.aside}>{parts.rune}</div>
                {parts.verification}
                {parts.failure}
                <div className={styles.foot}>
                  {parts.privacy}
                  <div className={styles.send}>{parts.submit}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
  </ContactForm>
);
