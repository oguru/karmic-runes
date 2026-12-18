import { insertMail } from "../mail/mailRecords";
import { composeContactSubject, composeRuneLink } from "./composeContactEmail";
import { type ContactInput } from "./contactInput";

/**
 * Keeps a copy of a note that has been emailed, so it can be read and answered in the admin
 * mailbox. The copy is a convenience: a note the inbox already has is never refused because it
 * could not be kept, and only why it failed is logged.
 */
export const keepContactNote = async (
  { DB, PUBLIC_ORIGIN }: Pick<Env, "DB" | "PUBLIC_ORIGIN">,
  input: ContactInput
): Promise<void> => {
  try {
    await insertMail(DB, {
      direction: "received",
      origin: "contact_form",
      correspondentName: input.name,
      correspondentEmail: input.email.toLowerCase(),
      subject: composeContactSubject(input),
      body: [input.message, ...composeRuneLink(input, PUBLIC_ORIGIN)].join("\n")
    });
  } catch (error) {
    console.error("Contact note copy not kept", error instanceof Error ? error.message : "unknown");
  }
};
