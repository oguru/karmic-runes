import { CONTACT_EMAIL, SITE_NAME } from "@/constants/site";

const RESEND_SEND_URL = "https://api.resend.com/emails";
const SEND_TIMEOUT_MS = 8000;
const RATE_LIMITED_STATUS = 429;
const MAIL_FROM = `${SITE_NAME} <${CONTACT_EMAIL}>`;

export type OutgoingMail = { to: string; subject: string; body: string; inReplyTo: string | null };

export type MailSendResult = "sent" | "not_configured" | "limit_reached" | "refused";

/**
 * Sends a plain-text email from the site's own address through the Resend API, which (unlike the
 * Email Sending binding) may write to anyone on the free plan. `inReplyTo` is the Message-ID of the
 * email being answered, so the other person's mail app keeps the two together. Nothing about the
 * email is logged, only why it failed.
 */
export const sendMail = async (
  { RESEND_API_KEY }: Pick<Env, "RESEND_API_KEY">,
  { to, subject, body, inReplyTo }: OutgoingMail
): Promise<MailSendResult> => {
  if (!RESEND_API_KEY) return "not_configured";

  try {
    const response = await fetch(RESEND_SEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [to],
        subject,
        text: body,
        ...(inReplyTo && { headers: { "In-Reply-To": inReplyTo, References: inReplyTo } })
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS)
    });

    if (response.ok) return "sent";

    console.error(`Mail refused: ${response.status}`);

    return response.status === RATE_LIMITED_STATUS ? "limit_reached" : "refused";
  } catch (error) {
    console.error("Mail not sent", error instanceof Error ? error.message : "unknown");

    return "refused";
  }
};
