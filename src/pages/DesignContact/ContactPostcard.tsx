import { useState } from "react";

import { Postmark } from "@/components/atoms/Postmark/Postmark";
import { Stamp } from "@/components/atoms/Stamp/Stamp";
import { ContactHeading } from "@/components/molecules/ContactHeading/ContactHeading";
import { ContactForm } from "@/components/organisms/ContactForm/ContactForm";
import { type ContactLayoutProps } from "@/models/contact/ContactLayoutProps";
import motion from "@/styles/motion.module.css";
import paper from "@/styles/paper.module.css";
import { classNames } from "@/utils/view/classNames";
import { formatPostmarkDate } from "@/utils/view/formatPostmarkDate";

import styles from "./ContactPostcard.module.css";
import { PostcardPicture } from "./PostcardPicture";

/**
 * The contact page as the back of a postcard: the sender written as the address beside a stamp,
 * the message beside it. Sending postmarks the stamp, then turns the card over to its picture, a
 * night trail with a pin dropped where the note is going.
 */
export const ContactPostcard = ({ submission, verification, runeNumber }: ContactLayoutProps) => {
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
          <ContactHeading className={styles.heading} />
          <div className={styles.flip}>
            <div className={styles.card}>
              <div className={classNames(styles.face, styles.back, paper.shadowed)}>
                <div className={classNames(styles.paper, paper.wobbly)} inert={status === "sent"}>
                  <div className={styles.stampArea}>
                    <div className={styles.stamp}>
                      <Stamp />
                    </div>
                    {status === "sent" && (
                      <div className={classNames(styles.postmark, motion.thump)}>
                        <Postmark date={postmarkDate} />
                      </div>
                    )}
                  </div>
                  <div className={styles.address}>
                    {parts.name}
                    {parts.email}
                    {parts.rune}
                  </div>
                  <div className={styles.message}>{parts.message}</div>
                  <div className={styles.foot}>
                    {parts.verification}
                    {parts.failure}
                    {parts.privacy}
                    <div className={styles.send}>{parts.submit}</div>
                  </div>
                </div>
              </div>
              <div className={classNames(styles.face, styles.front, paper.shadowed)}>
                <div className={classNames(styles.paper, paper.wobbly)}>
                  <PostcardPicture sent={status === "sent"} />
                  {parts.sent}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ContactForm>
  );
};
