import { SITE_NAME } from "@/constants/site";

import { SITE_SENDER } from "../siteSender";
import { type ContactInput } from "./contactInput";

const UNSAFE_DISPLAY_NAME_CHARACTERS = /[<>"\\@]/g;

const toDisplayName = (name: string, fallback: string) =>
  name.replace(UNSAFE_DISPLAY_NAME_CHARACTERS, "").trim() || fallback;

/**
 * The email that carries a note to the inboxes: from the site's own address, with the visitor as
 * Reply-To so answering writes back to them. The visitor's address is never used as the sender.
 */
export const composeContactEmail = (
  { name, email, message, runeNumber }: ContactInput,
  { inboxes, origin }: { inboxes: string[]; origin: string }
): EmailMessageBuilder => {
  const about = runeNumber === undefined ? "" : ` about rune No. ${runeNumber}`;
  const runeLink =
    runeNumber === undefined ? [] : ["", `About rune No. ${runeNumber}: ${origin}/${runeNumber}`];

  return {
    from: SITE_SENDER,
    to: inboxes,
    replyTo: { name: toDisplayName(name, email), email },
    subject: `${SITE_NAME}: a note from ${name}${about}`,
    text: [`${name} <${email}> wrote:`, "", message, ...runeLink].join("\n")
  };
};
