import { MAIL_LIMITS, MAIL_TAGS } from "@/constants/mail";
import { type MailSummary } from "@/models/mail/MailSummary";

/** The name the other person gave, or their address when there is none. */
export const getCorrespondentName = ({
  correspondentName,
  correspondentEmail
}: Pick<MailSummary, "correspondentName" | "correspondentEmail">) =>
  correspondentName ?? correspondentEmail;

/** What is worth pointing out about a message beside its date, as one line. */
export const getMailTags = ({ origin, unread }: Pick<MailSummary, "origin" | "unread">) =>
  [origin === "contact_form" && MAIL_TAGS.contactNote, unread && MAIL_TAGS.unread]
    .filter(Boolean)
    .join(" · ");

/** The subject of an answer: the original with `Re:` in front, unless it already has one. */
export const getReplySubject = (subject: string) =>
  (/^re:/i.test(subject) ? subject : `Re: ${subject}`).slice(0, MAIL_LIMITS.subject);
