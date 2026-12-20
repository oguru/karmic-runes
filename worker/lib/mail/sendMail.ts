import { CONTACT_EMAIL, SITE_NAME } from "@/constants/site";

const RESEND_SEND_URL = "https://api.resend.com/emails";
const RESEND_BATCH_URL = `${RESEND_SEND_URL}/batch`;
const SEND_TIMEOUT_MS = 8000;
const RATE_LIMITED_STATUS = 429;
const MAX_BATCH_SIZE = 100;
const MAIL_FROM = `${SITE_NAME} <${CONTACT_EMAIL}>`;

export type OutgoingMail = {
  to: string;
  subject: string;
  body: string;
  inReplyTo?: string | null;
  html?: string;
  headers?: Record<string, string>;
};

export type MailSendResult = "sent" | "not_configured" | "limit_reached" | "refused";

type ResendEnv = Pick<Env, "RESEND_API_KEY">;

const toResendMessage = ({ to, subject, body, inReplyTo, html, headers }: OutgoingMail) => ({
  from: MAIL_FROM,
  to: [to],
  subject,
  text: body,
  ...(html && { html }),
  ...((inReplyTo || headers) && {
    headers: { ...(inReplyTo && { "In-Reply-To": inReplyTo, References: inReplyTo }), ...headers }
  })
});

const postToResend = async (
  { RESEND_API_KEY }: ResendEnv,
  url: string,
  payload: unknown
): Promise<MailSendResult> => {
  if (!RESEND_API_KEY) return "not_configured";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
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

/**
 * Sends an email from the site's own address through the Resend API, which (unlike the Email
 * Sending binding) may write to anyone on the free plan. It always carries the plain text, and the
 * `html` too when there is one. `inReplyTo` is the Message-ID of the email being answered, so the
 * other person's mail app keeps the two together. Nothing about the email is logged, only why it
 * failed.
 */
export const sendMail = (env: ResendEnv, mail: OutgoingMail): Promise<MailSendResult> =>
  postToResend(env, RESEND_SEND_URL, toResendMessage(mail));

/**
 * Sends many separate emails, each to its own recipient, in as few requests as Resend allows (100
 * emails to a request). It stops at the first request that fails and returns why; `sent` means
 * every one went.
 */
export const sendMailBatch = async (
  env: ResendEnv,
  mails: OutgoingMail[]
): Promise<MailSendResult> => {
  for (let start = 0; start < mails.length; start += MAX_BATCH_SIZE) {
    const result = await postToResend(
      env,
      RESEND_BATCH_URL,
      mails.slice(start, start + MAX_BATCH_SIZE).map(toResendMessage)
    );

    if (result !== "sent") return result;
  }

  return "sent";
};
