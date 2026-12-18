import { SITE_NAME } from "@/constants/site";

import { SITE_SENDER } from "../siteSender";
import { type ContactInput } from "./contactInput";

const UNSAFE_DISPLAY_NAME_CHARACTERS = /[<>"\\@]/g;

const toDisplayName = (name: string, fallback: string) =>
  name.replace(UNSAFE_DISPLAY_NAME_CHARACTERS, "").trim() || fallback;

/** The subject a note is given, wherever it is read. */
export const composeContactSubject = ({ name, runeNumber }: ContactInput) => {
  const about = runeNumber === undefined ? "" : ` about rune No. ${runeNumber}`;

  return `${SITE_NAME}: a note from ${name}${about}`;
};

/** The lines that link a note to the rune it is about, or none when it is not about one. */
export const composeRuneLink = ({ runeNumber }: ContactInput, origin: string) =>
  runeNumber === undefined ? [] : ["", `About rune No. ${runeNumber}: ${origin}/${runeNumber}`];

/**
 * The email that carries a note to the inboxes: from the site's own address, with the visitor as
 * Reply-To so answering writes back to them. The visitor's address is never used as the sender.
 */
export const composeContactEmail = (
  input: ContactInput,
  { inboxes, origin }: { inboxes: string[]; origin: string }
): EmailMessageBuilder => {
  const { name, email, message } = input;

  return {
    from: SITE_SENDER,
    to: inboxes,
    replyTo: { name: toDisplayName(name, email), email },
    subject: composeContactSubject(input),
    text: [`${name} <${email}> wrote:`, "", message, ...composeRuneLink(input, origin)].join("\n")
  };
};
