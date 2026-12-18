import { type ContactNote } from "./ContactNote";

/** Where sending a note has got to, and how to send it. */
export type ContactSubmission = {
  send: (note: ContactNote) => Promise<void>;
  sending: boolean;
  sent: boolean;
  failure: string | null;
  canSend: boolean;
};
