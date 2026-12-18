import { CONTACT_LIMITS } from "./contact";

export const MAIL_LIMITS = { email: CONTACT_LIMITS.email, subject: 200, body: 10_000 };

export const MAIL_DIRECTION_LABELS = { received: "From", sent: "To" };

export const MAIL_TAGS = { contactNote: "Contact note", unread: "New" };

export const BACK_TO_MAIL_LABEL = "Back to the mailbox";

export const MAIL_EMPTY_BODY = "(There is no plain text to show.)";

export const MAIL_PARTIAL_NOTE =
  "Only the plain text is kept here: attachments, formatted versions and anything past the start of a long message are left out. The full email is in your own inbox.";
