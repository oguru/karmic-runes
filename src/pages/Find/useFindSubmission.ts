import { useState } from "react";

import { useTurnstileToken } from "@/hooks/useTurnstileToken";
import { type FindFields } from "@/models/finds/FindFields";
import { submitFind } from "@/utils/api/submitFind";

type Submission = { photo: Blob; fields: FindFields };

/**
 * Sends a find and tracks where it is: how far the upload has got, why it failed and whether it
 * went through. Each attempt needs a fresh Turnstile token, so `verificationRound` changes after
 * every attempt for the widget's `key`. A refusal gets a new idempotency key; a failure to reach
 * the server keeps the key so the retry cannot create a second find.
 */
export const useFindSubmission = (stoneId: number) => {
  const { token, round, setToken, renew } = useTurnstileToken();
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);

  const send = async ({ photo, fields }: Submission) => {
    if (!token) return;

    setSending(true);
    setProgress(0);
    setFailure(null);

    const result = await submitFind({
      stoneId,
      photo,
      fields,
      idempotencyKey,
      turnstileToken: token,
      onProgress: setProgress
    });

    setSending(false);

    if (result.type === "sent") {
      setSent(true);

      return;
    }

    setFailure(result.message);
    renew();

    if (result.type === "refused") setIdempotencyKey(crypto.randomUUID());
  };

  return {
    send,
    sending,
    sent,
    progress,
    failure,
    canSend: token !== null && !sending,
    verificationRound: round,
    setTurnstileToken: setToken
  };
};
