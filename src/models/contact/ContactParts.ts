import { type ReactNode } from "react";

export type ContactPartName =
  | "name"
  | "email"
  | "message"
  | "rune"
  | "privacy"
  | "verification"
  | "failure"
  | "sent"
  | "submit";

/** The pieces of a contact form, ready to be arranged on a page. `failure` and `sent` are null until they apply. */
export type ContactParts = Record<ContactPartName, ReactNode>;
