import { CONTACT_API_PATH } from "@/constants/contact";
import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { TURNSTILE_TOKEN_HEADER } from "@/constants/turnstile";
import { type ContactNote } from "@/models/contact/ContactNote";
import { readRefusal } from "@/utils/api/readRefusal";

type SubmitContactResult = { type: "sent" } | { type: "failed"; message: string };

/** Sends a note to the Worker. A failure carries a sentence the writer can read. */
export const submitContact = async (
  note: ContactNote,
  turnstileToken: string
): Promise<SubmitContactResult> => {
  try {
    const response = await fetch(CONTACT_API_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json", [TURNSTILE_TOKEN_HEADER]: turnstileToken },
      body: JSON.stringify(note)
    });

    if (response.ok) return { type: "sent" };

    return { type: "failed", message: readRefusal(await response.text()) };
  } catch {
    return { type: "failed", message: NETWORK_FAILURE_MESSAGE };
  }
};
