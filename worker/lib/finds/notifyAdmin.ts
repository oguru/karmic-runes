import { ADMIN_QUEUE_PAGE_PATH } from "@/constants/admin";
import { SITE_NAME } from "@/constants/site";

import { readEmailErrorCode } from "../readEmailErrorCode";
import { readInboxes } from "../readInboxes";
import { SITE_SENDER } from "../siteSender";

const WEBHOOK_TIMEOUT_MS = 5000;

type AdminNotificationEnv = Pick<
  Env,
  "NOTIFY_WEBHOOK_URL" | "EMAIL" | "CONTACT_INBOX" | "PUBLIC_ORIGIN"
>;

const pingWebhook = async (webhookUrl: string, runeNumber: number) => {
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: `A find is waiting on rune ${runeNumber}`,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS)
    });
  } catch (error) {
    console.error("Admin notification failed", error instanceof Error ? error.message : "unknown");
  }
};

const emailInbox = async (
  { EMAIL, CONTACT_INBOX, PUBLIC_ORIGIN }: AdminNotificationEnv,
  runeNumber: number
) => {
  const inboxes = readInboxes(CONTACT_INBOX);

  if (inboxes.length === 0) return;

  try {
    await EMAIL.send({
      from: SITE_SENDER,
      to: inboxes,
      subject: `${SITE_NAME}: a find is waiting on rune No. ${runeNumber}`,
      text: `A find is waiting on rune No. ${runeNumber}.\n\nReview it: ${PUBLIC_ORIGIN}${ADMIN_QUEUE_PAGE_PATH}`
    });
  } catch (error) {
    console.error(`Admin email not sent: ${readEmailErrorCode(error)}`);
  }
};

/**
 * Tells the curator a find is waiting, naming only the rune: by email to the private inboxes, and by
 * a plain-text POST to the webhook address if one is set (to reach a phone, for instance). Each
 * does nothing when its setting is empty, and a failure is logged and otherwise ignored so it
 * never affects the find.
 */
export const notifyAdmin = async (env: AdminNotificationEnv, runeNumber: number): Promise<void> => {
  await Promise.all([pingWebhook(env.NOTIFY_WEBHOOK_URL, runeNumber), emailInbox(env, runeNumber)]);
};
