import { type MailSummary } from "./MailSummary";

/**
 * A message with its plain-text body. `isPartial` is true when attachments, or the end of a long
 * message, were left out of the copy kept here.
 */
export type MailMessage = MailSummary & { body: string; isPartial: boolean };
