import { z } from "zod";

import { type TurnstileAction } from "@/models/turnstile/TurnstileAction";

import { FindRefusedError } from "./findRefusals";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SITEVERIFY_TIMEOUT_MS = 5000;

const siteverifySchema = z.object({
  success: z.boolean(),
  action: z.string().optional(),
  hostname: z.string().optional(),
  metadata: z.object({ result_with_testing_key: z.boolean().optional() }).optional()
});

type TurnstileCheck = { token: string; ip: string | null; action: TurnstileAction };

const askCloudflare = async (secret: string, { token, ip }: TurnstileCheck) => {
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, ...(ip && { remoteip: ip }) }),
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS)
    });
    const answer = response.ok ? siteverifySchema.safeParse(await response.json()) : null;

    return answer?.success ? answer.data : null;
  } catch {
    return null;
  }
};

/**
 * Checks a Turnstile token with Cloudflare, which never trusts the browser's word for it. Throws
 * `FindRefusedError` when the token is not valid, was meant for another action or site, or
 * Cloudflare cannot be reached (the check fails closed). Cloudflare's documented test secrets
 * answer without an action or the real hostname and say so in `metadata`, so those two checks are
 * skipped for that answer only.
 */
export const verifyTurnstile = async (
  { TURNSTILE_SECRET, PUBLIC_ORIGIN }: Pick<Env, "TURNSTILE_SECRET" | "PUBLIC_ORIGIN">,
  check: TurnstileCheck
): Promise<void> => {
  const answer = await askCloudflare(TURNSTILE_SECRET, check);

  if (!answer) throw new FindRefusedError("verification_unavailable");

  if (!answer.success) throw new FindRefusedError("verification_failed");

  if (answer.metadata?.result_with_testing_key) return;

  if (answer.action !== check.action || answer.hostname !== new URL(PUBLIC_ORIGIN).hostname) {
    throw new FindRefusedError("verification_failed");
  }
};
