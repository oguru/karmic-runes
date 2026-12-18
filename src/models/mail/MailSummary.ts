export type MailDirection = "received" | "sent";

export type MailOrigin = "email" | "contact_form" | "admin";

/**
 * A message as listed in the mailbox. `correspondentEmail` is the other person: who it came from,
 * or who it was sent to. `unread` is true until the admin opens the conversation it is in.
 */
export type MailSummary = {
  id: number;
  direction: MailDirection;
  origin: MailOrigin;
  correspondentName: string | null;
  correspondentEmail: string;
  subject: string;
  createdAt: number;
  unread: boolean;
};
