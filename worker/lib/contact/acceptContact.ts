import { FindRefusedError } from "../finds/findRefusals";
import { dayWindow, hourWindow } from "../finds/rateLimiter";
import { readNetwork } from "../finds/readNetwork";
import { takeLimits } from "../finds/takeLimits";
import { readTurnstileToken, spendTurnstileToken } from "../finds/turnstileToken";
import { verifyTurnstile } from "../finds/verifyTurnstile";
import { nowInSeconds } from "../nowInSeconds";
import { readInboxes } from "../readInboxes";
import { parseContactInput } from "./contactInput";
import { keepContactNote } from "./keepContactNote";
import { sendContactEmail } from "./sendContactEmail";

const NOTES_PER_NETWORK_PER_HOUR = 3;
const NOTES_PER_NETWORK_PER_DAY = 6;
const NOTES_PER_DAY = 40;
const MAX_CONTACT_BYTES = 12_288;

/**
 * Runs a note through the gates in `docs/architecture/abuse-and-moderation.md`, then emails it to the
 * private inbox and keeps a copy in the admin mailbox. Throws `FindRefusedError` when refused, or
 * when the inbox is not configured or the email cannot be sent.
 */
export const acceptContact = async (env: Env, request: Request): Promise<void> => {
  if (readInboxes(env.CONTACT_INBOX).length === 0)
    throw new FindRefusedError("contact_unavailable");

  if (Number(request.headers.get("Content-Length")) > MAX_CONTACT_BYTES) {
    throw new FindRefusedError("invalid_contact");
  }

  const token = readTurnstileToken(request);
  const network = await readNetwork(request, env.IP_HASH_SECRET);

  await verifyTurnstile(env, { token, ip: network.address, action: "contact" });

  const now = nowInSeconds();

  await spendTurnstileToken(env.DB, token, now);
  await takeLimits(
    env.DB,
    [
      {
        bucket: `ip:${network.hash}:contact:hour`,
        window: hourWindow(now),
        limit: NOTES_PER_NETWORK_PER_HOUR
      },
      {
        bucket: `ip:${network.hash}:contact:day`,
        window: dayWindow(now),
        limit: NOTES_PER_NETWORK_PER_DAY
      },
      { bucket: "contact:day", window: dayWindow(now), limit: NOTES_PER_DAY }
    ],
    { refusal: "contact_limit_reached", now }
  );

  const input = await parseContactInput(request);

  await sendContactEmail(env, input);
  await keepContactNote(env, input);
};
