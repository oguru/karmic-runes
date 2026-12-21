import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { PrivacyLink } from "@/components/atoms/PrivacyLink/PrivacyLink";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { CONTACT_COPY, CONTACT_LIMITS } from "@/constants/contact";
import { type ContactPartName, type ContactParts } from "@/models/contact/ContactParts";
import { type ContactStatus } from "@/models/contact/ContactStatus";
import { type ContactSubmission } from "@/models/contact/ContactSubmission";
import { classNames } from "@/utils/view/classNames";
import { getScrollBehavior } from "@/utils/view/scroll";

import styles from "./ContactForm.module.css";

type ContactFormProps = {
  submission: ContactSubmission;
  verification: ReactNode;
  runeNumber?: number | null;
  className?: string;
  classes?: Partial<Record<ContactPartName, string>>;
  children: (parts: ContactParts, status: ContactStatus) => ReactNode;
};

const RUNE_NUMBER_PATTERN = `[0-9]{1,${CONTACT_LIMITS.runeNumberDigits}}`;
const COUNT_SHOWN_FROM = CONTACT_LIMITS.message * 0.8;

/**
 * Everything a contact page does, with none of how it looks. It keeps what has been typed (so a
 * failed send loses nothing), brings the writer's attention to a failure or to the sent note, and
 * hands `children` the pieces to arrange. `runeNumber` fills the optional rune field to begin with.
 */
export const ContactForm = ({
  submission,
  verification,
  runeNumber = null,
  className,
  classes = {},
  children
}: ContactFormProps) => {
  const [draft, setDraft] = useState({
    name: "",
    email: "",
    message: "",
    runeNumber: runeNumber === null ? "" : String(runeNumber)
  });
  const failureRef = useRef<HTMLParagraphElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const { sending, failure } = submission;
  const status: ContactStatus = submission.sent ? "sent" : sending ? "sending" : "writing";

  useEffect(() => {
    if (failure) failureRef.current?.focus();
  }, [failure]);

  useEffect(() => {
    if (status !== "sent") return;

    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: "center", behavior: getScrollBehavior() });
  }, [status]);

  const update = (patch: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const { name, email, message } = draft;

    void submission.send({
      name,
      email,
      message,
      ...(draft.runeNumber && { runeNumber: Number(draft.runeNumber) })
    });
  };

  const parts: ContactParts = {
    name: (
      <TextField
        surface="ruled"
        label="Your name"
        name="name"
        autoComplete="name"
        required
        maxLength={CONTACT_LIMITS.name}
        value={draft.name}
        disabled={sending}
        onChange={(event) => update({ name: event.target.value })}
      />
    ),
    email: (
      <TextField
        surface="ruled"
        label="Your email address"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        maxLength={CONTACT_LIMITS.email}
        value={draft.email}
        disabled={sending}
        onChange={(event) => update({ email: event.target.value })}
      />
    ),
    message: (
      <TextArea
        surface="ruled"
        label="Your message"
        name="message"
        rows={6}
        required
        maxLength={CONTACT_LIMITS.message}
        hint={
          draft.message.length >= COUNT_SHOWN_FROM
            ? `${draft.message.length} of ${CONTACT_LIMITS.message} characters`
            : undefined
        }
        value={draft.message}
        disabled={sending}
        onChange={(event) => update({ message: event.target.value })}
      />
    ),
    rune: (
      <div className={classNames(styles.rune, classes.rune)}>
        <TextField
          surface="ruled"
          label="About rune No. (optional)"
          name="rune"
          inputMode="numeric"
          pattern={RUNE_NUMBER_PATTERN}
          maxLength={CONTACT_LIMITS.runeNumberDigits}
          value={draft.runeNumber}
          disabled={sending}
          onChange={(event) => update({ runeNumber: event.target.value })}
        />
        {draft.runeNumber && (
          <Button
            tone="text"
            aria-label="Remove rune number"
            disabled={sending}
            onClick={() => update({ runeNumber: "" })}
          >
            Remove
          </Button>
        )}
      </div>
    ),
    privacy: (
      <p className={classNames(styles.privacy, classes.privacy)}>
        {CONTACT_COPY.privacy} <PrivacyLink />
      </p>
    ),
    verification,
    failure: failure && (
      <p
        ref={failureRef}
        className={classNames(styles.failure, classes.failure)}
        role="alert"
        tabIndex={-1}
      >
        {failure}
      </p>
    ),
    sent: status === "sent" && (
      <div ref={sentRef} className={classNames(styles.sent, classes.sent)} tabIndex={-1}>
        <p className={styles.sentTitle}>{CONTACT_COPY.sent}</p>
        <p className={styles.sentDetail}>{CONTACT_COPY.sentDetail}</p>
      </div>
    ),
    submit: (
      <Button tone="primary" type="submit" disabled={!submission.canSend} aria-busy={sending}>
        {sending ? CONTACT_COPY.sending : CONTACT_COPY.send}
        <Glyph name="envelope" />
      </Button>
    )
  };

  return (
    <form className={className} onSubmit={handleSubmit}>
      {children(parts, status)}
    </form>
  );
};
