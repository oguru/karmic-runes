import { forwardToInboxes } from "../forwardToInboxes";
import { storeIncomingMail } from "./storeIncomingMail";

/**
 * The email handler for mail sent to the site's own address: forwards it to the inboxes exactly as
 * before, then keeps a copy in the admin mailbox. Nothing is kept for mail that was refused or
 * could not be forwarded at all, which the sending server will try again. A copy that cannot be
 * kept is logged and never affects the forwarding.
 */
export const receiveMail = async (
  message: ForwardableEmailMessage,
  env: Pick<Env, "CONTACT_INBOX" | "DB">
): Promise<void> => {
  if (!(await forwardToInboxes(message, env))) return;

  try {
    await storeIncomingMail(env.DB, message);
  } catch (error) {
    console.error("Mail copy not kept", error instanceof Error ? error.message : "unknown");
  }
};
