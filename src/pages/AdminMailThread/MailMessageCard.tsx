import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { ADMIN_MAIL_PAGE_PATH, ADMIN_MAIL_PATH } from "@/constants/admin";
import { MAIL_DIRECTION_LABELS, MAIL_EMPTY_BODY, MAIL_PARTIAL_NOTE } from "@/constants/mail";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type MailMessage } from "@/models/mail/MailMessage";
import layout from "@/styles/layout.module.css";
import { classNames } from "@/utils/view/classNames";
import { dateFromSeconds, formatDateTime } from "@/utils/view/dates";
import { getCorrespondentName, getMailTags } from "@/utils/view/mail";

import styles from "./AdminMailThread.module.css";

type MailMessageCardProps = { message: MailMessage };

/**
 * One message of a conversation as plain text, with who it was from or to, when, and a button to
 * delete it. Deleting returns to the mailbox, as the page the admin opened may be the one deleted.
 */
export const MailMessageCard = ({ message }: MailMessageCardProps) => {
  const { run, busy, error } = useAdminAction();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const headingId = `mail-${message.id}`;
  const sentAt = dateFromSeconds(message.createdAt);
  const tags = getMailTags(message);

  const remove = async () => {
    const response = await run(
      `${ADMIN_MAIL_PATH}/${message.id}`,
      { method: "DELETE" },
      { refresh: false }
    );

    setConfirming(false);

    if (response) navigate(ADMIN_MAIL_PAGE_PATH);
  };

  return (
    <article
      className={classNames(styles.message, message.direction === "sent" && styles.sent)}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className={styles.subject}>
        {message.subject}
      </h2>
      <p className={styles.meta}>
        {MAIL_DIRECTION_LABELS[message.direction]} {getCorrespondentName(message)} ·{" "}
        <time dateTime={sentAt.toISOString()}>{formatDateTime(sentAt)}</time>
        {tags && ` · ${tags}`}
      </p>
      <p className={styles.body}>{message.body || MAIL_EMPTY_BODY}</p>
      {message.isPartial && <p className={styles.meta}>{MAIL_PARTIAL_NOTE}</p>}
      <div className={layout.actions}>
        <Button onClick={() => setConfirming(true)} disabled={busy}>
          Delete
        </Button>
        {error && <p role="alert">{error}</p>}
      </div>
      {confirming && (
        <ConfirmDialog
          title="Delete this message?"
          message="It is removed from the mailbox for good. Copies already in an inbox are not affected."
          confirmLabel="Delete message"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </article>
  );
};
