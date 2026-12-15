import { useState } from "react";

import { useTurnstileToken } from "@/hooks/useTurnstileToken";
import { type ReportReason } from "@/models/reports/ReportReason";
import { submitReport } from "@/utils/api/submitReport";

type Report = { reason: ReportReason; note: string };

/**
 * Sends a report for one chapter and tracks whether it is on its way, why it failed and whether it
 * went through. Each attempt needs a fresh Turnstile token, so `verificationRound` changes after a
 * failure for the widget's `key`.
 */
export const useReportSubmission = (eventId: number) => {
  const { token, round, setToken, renew } = useTurnstileToken();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const send = async ({ reason, note }: Report) => {
    if (!token) return;

    setSending(true);
    setFailure(null);

    const result = await submitReport({ eventId, reason, note, turnstileToken: token });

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
