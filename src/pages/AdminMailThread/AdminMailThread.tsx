import { Link, useLoaderData, useRevalidator } from "react-router";

import { MailComposeForm } from "@/components/organisms/MailComposeForm/MailComposeForm";
import { ADMIN_MAIL_PAGE_PATH } from "@/constants/admin";
import { BACK_TO_MAIL_LABEL } from "@/constants/mail";
import { getCorrespondentName, getReplySubject } from "@/utils/view/mail";

import styles from "./AdminMailThread.module.css";
import { type adminMailThreadLoader } from "./adminMailThreadLoader";
import { MailMessageCard } from "./MailMessageCard";

export const AdminMailThread = () => {
  const { messages, newest } = useLoaderData<Awaited<ReturnType<typeof adminMailThreadLoader>>>();
  const { revalidate } = useRevalidator();
  const replyTarget = messages.find(({ direction }) => direction === "received") ?? newest;

  return (
    <>
      <p>
        <Link to={ADMIN_MAIL_PAGE_PATH}>{BACK_TO_MAIL_LABEL}</Link>
      </p>
      <h1>{getCorrespondentName(newest)}</h1>
      <MailComposeForm
        key={newest.id}
        to={newest.correspondentEmail}
        subject={getReplySubject(replyTarget.subject)}
        replyToId={replyTarget.id}
        submitLabel="Send reply"
        onSent={() => revalidate()}
      />
      <ul className={styles.messages}>
        {messages.map((message) => (
          <li key={message.id}>
            <MailMessageCard message={message} />
          </li>
        ))}
      </ul>
    </>
  );
};
