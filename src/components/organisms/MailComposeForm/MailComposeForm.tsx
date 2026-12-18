import { type FormEvent, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ADMIN_MAIL_PATH } from "@/constants/admin";
import { MAIL_LIMITS } from "@/constants/mail";
import { useAdminAction } from "@/hooks/useAdminAction";
import layout from "@/styles/layout.module.css";

type MailComposeFormProps = {
  to?: string;
  subject?: string;
  replyToId?: number;
  submitLabel: string;
  onSent: (id: number) => void;
};

/**
 * Writes an email from the site's own address. With `to` the address is fixed, as in a reply, and
 * `replyToId` is the message being answered so the other person's mail app keeps the two together.
 * Once it is sent the message is cleared and `onSent` gets the id of the copy kept in the mailbox.
 */
export const MailComposeForm = ({
  to: fixedTo,
  subject: initialSubject = "",
  replyToId,
  submitLabel,
  onSent
}: MailComposeFormProps) => {
  const { run, busy, error } = useAdminAction();
  const [address, setAddress] = useState("");
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState("");

  const send = async (event: FormEvent) => {
    event.preventDefault();

    const response = await run(
      ADMIN_MAIL_PATH,
      { method: "POST", body: { to: fixedTo ?? address, subject, body, replyToId } },
      { refresh: false }
    );

    if (!response) return;

    const sent: { id: number } = await response.json();

    setBody("");
    onSent(sent.id);
  };

  return (
    <form className={layout.stack} onSubmit={send}>
      {fixedTo ? (
        <p>To: {fixedTo}</p>
      ) : (
        <TextField
          label="To"
          type="email"
          autoComplete="off"
          required
          maxLength={MAIL_LIMITS.email}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
      )}
      <TextField
        label="Subject"
        required
        maxLength={MAIL_LIMITS.subject}
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
      />
      <TextArea
        label="Message"
        required
        rows={8}
        maxLength={MAIL_LIMITS.body}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <div className={layout.actions}>
        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : submitLabel}
        </Button>
      </div>
    </form>
  );
};
