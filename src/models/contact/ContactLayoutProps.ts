import { type ReactNode } from "react";

import { type ContactSubmission } from "./ContactSubmission";

/** What every arrangement of the contact page is given: how to send, the check to pass, and the rune it is about. */
export type ContactLayoutProps = {
  submission: ContactSubmission;
  verification: ReactNode;
  runeNumber: number | null;
};
