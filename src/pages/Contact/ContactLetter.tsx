import { useState } from "react";

import { Envelope } from "@/components/atoms/Envelope/Envelope";
import { Postmark } from "@/components/atoms/Postmark/Postmark";
import { Stamp } from "@/components/atoms/Stamp/Stamp";
import { ContactHeading } from "@/components/molecules/ContactHeading/ContactHeading";
import { ContactForm } from "@/components/organisms/ContactForm/ContactForm";
import { type ContactLayoutProps } from "@/models/contact/ContactLayoutProps";
import motion from "@/styles/motion.module.css";
import paper from "@/styles/paper.module.css";
import tape from "@/styles/tape.module.css";
import { classNames } from "@/utils/view/classNames";
import { formatPostmarkDate } from "@/utils/view/formatPostmarkDate";

import styles from "./ContactLetter.module.css";

/**
 * The contact page as a sheet of writing paper taped to the desk, with the envelope it will go in
 * peeking out from behind. Sending folds the letter away into the envelope, which comes forward
 * to be postmarked while the desk closes up around it.
 */
export const ContactLetter = ({ submission, verification, runeNumber }: ContactLayoutProps) => {
  const [postmarkDate] = useState(() => formatPostmarkDate(new Date()));

  return (
    <ContactForm
      className={styles.desk}
      classes={{ sent: classNames(styles.sent, motion.rise), privacy: styles.privacy }}
      submission={submission}
      verification={verification}
      runeNumber={runeNumber}
    >
      {(parts, status) => (
        <div className={styles.scene} data-status={status}>
          <div className={styles.stage}>
            <div className={classNames(styles.paper, paper.shadowed, tape.taped)}>
              <div className={classNames(styles.sheet, paper.wobbly)}>
                <ContactHeading className={styles.header} />
                <div className={styles.writing} inert={status === "sent"}>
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
          <div className={styles.parcel}>
            <Envelope
              stamp={<Stamp />}
              postmark={
                status === "sent" && (
                  <div className={classNames(styles.thump, motion.thump)}>
                    <Postmark date={postmarkDate} />
                  </div>
                )
              }
            />
            {parts.sent}
          </div>
        </div>
      )}
    </ContactForm>
  );
};
