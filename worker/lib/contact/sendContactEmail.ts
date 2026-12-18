import { FindRefusedError } from "../finds/findRefusals";
import { readEmailErrorCode } from "../readEmailErrorCode";
import { readInboxes } from "../readInboxes";
import { composeContactEmail } from "./composeContactEmail";
import { type ContactInput } from "./contactInput";

/**
 * Sends a note to the private inboxes through the Email Sending binding. Nothing about the note is
 * logged, only that sending failed. Throws `FindRefusedError("contact_unavailable")` when it did.
 */
export const sendContactEmail = async (
  { EMAIL, CONTACT_INBOX, PUBLIC_ORIGIN }: Pick<Env, "EMAIL" | "CONTACT_INBOX" | "PUBLIC_ORIGIN">,
  input: ContactInput
): Promise<void> => {
  try {
    await EMAIL.send(
      composeContactEmail(input, { inboxes: readInboxes(CONTACT_INBOX), origin: PUBLIC_ORIGIN })
    );
  } catch (error) {
    console.error(`contact email not sent: ${readEmailErrorCode(error)}`);
    throw new FindRefusedError("contact_unavailable");
  }
};
