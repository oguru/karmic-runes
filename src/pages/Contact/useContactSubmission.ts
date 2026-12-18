import { useState } from "react";

import { useTurnstileToken } from "@/hooks/useTurnstileToken";
import { type ContactNote } from "@/models/contact/ContactNote";
import { type ContactSubmission } from "@/models/contact/ContactSubmission";
import { submitContact } from "@/utils/api/submitContact";

/**
 * Sends a note to the curator and tracks whether it is on its way, why it failed and whether it
 * went through. Each attempt needs a fresh Turnstile token, so `verificationRound` changes after a
 * failure for the widget's `key`.
 */
export const useContactSubmission = (): ContactSubmission & {
  verificationRound: number;
  setTurnstileToken: (token: string | null) => void;
} => {
  const { token, round, setToken, renew } = useTurnstileToken();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const send = async (note: ContactNote) => {
    if (!token) return;

    setSending(true);
    setFailure(null);

    const result = await submitContact(note, token);

    setSending(false);

    if (result.type === "sent") {
      setSent(true);

      return;
    }

    setFailure(result.message);
    renew();
  };

  return {
    send,
    sending,
    sent,
    failure,
    canSend: token !== null && !sending,
    verificationRound: round,
    setTurnstileToken: setToken
  };
};
