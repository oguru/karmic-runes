import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { REPORTS_PATH } from "@/constants/reports";
import { TURNSTILE_TOKEN_HEADER } from "@/constants/turnstile";
import { type ReportReason } from "@/models/reports/ReportReason";
import { readRefusal } from "@/utils/api/readRefusal";

type SubmitReportOptions = {
  eventId: number;
  reason: ReportReason;
  note: string;
  turnstileToken: string;
};

type SubmitReportResult = { type: "sent" } | { type: "failed"; message: string };

/**
 * Reports a chapter to the Worker. A blank note is left out. A failure carries a sentence the
 * reporter can read.
 */
export const submitReport = async ({
  eventId,
  reason,
  note,
  turnstileToken
}: SubmitReportOptions): Promise<SubmitReportResult> => {
  try {
    const response = await fetch(REPORTS_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json", [TURNSTILE_TOKEN_HEADER]: turnstileToken },
      body: JSON.stringify({ eventId, reason, ...(note.trim() && { note: note.trim() }) })
    });

    if (response.ok) return { type: "sent" };

    return { type: "failed", message: readRefusal(await response.text()) };
  } catch {
    return { type: "failed", message: NETWORK_FAILURE_MESSAGE };
  }
};
