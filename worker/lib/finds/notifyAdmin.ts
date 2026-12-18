import { ADMIN_QUEUE_PAGE_PATH } from "@/constants/admin";
import { SITE_NAME } from "@/constants/site";

import { readEmailErrorCode } from "../readEmailErrorCode";
import { readInboxes } from "../readInboxes";
import { SITE_SENDER } from "../siteSender";

const TELEGRAM_API_URL = "https://api.telegram.org";
const PHONE_ALERT_TIMEOUT_MS = 5000;

type AdminNotificationEnv = Pick<
  Env,
  "TELEGRAM_BOT_TOKEN" | "TELEGRAM_CHAT_ID" | "EMAIL" | "CONTACT_INBOX" | "PUBLIC_ORIGIN"
>;

const messagePhone = async (
  { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID }: AdminNotificationEnv,
  runeNumber: number
) => {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;

  try {
    const response = await fetch(`${TELEGRAM_API_URL}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: `A find is waiting on rune ${runeNumber}`
      }),
      signal: AbortSignal.timeout(PHONE_ALERT_TIMEOUT_MS)
    });

    if (!response.ok) console.error(`Phone alert refused: ${response.status}`);
  } catch (error) {
    console.error("Phone alert failed", error instanceof Error ? error.message : "unknown");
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
 * a Telegram message from the site's bot if its token and chat are set (to reach a phone). Each
 * does nothing when its settings are empty, and a failure is logged and otherwise ignored so it
 * never affects the find.
 */
export const notifyAdmin = async (env: AdminNotificationEnv, runeNumber: number): Promise<void> => {
  await Promise.all([messagePhone(env, runeNumber), emailInbox(env, runeNumber)]);
};
