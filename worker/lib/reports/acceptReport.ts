import { FindRefusedError } from "../finds/findRefusals";
import { dayWindow } from "../finds/rateLimiter";
import { readNetwork } from "../finds/readNetwork";
import { takeLimits } from "../finds/takeLimits";
import { readTurnstileToken, spendTurnstileToken } from "../finds/turnstileToken";
import { verifyTurnstile } from "../finds/verifyTurnstile";
import { nowInSeconds } from "../nowInSeconds";
import { parseReportInput } from "./reportInput";
import { insertReport, isReportable } from "./reportRecords";

const REPORTS_PER_NETWORK_PER_DAY = 10;
const REPORTS_PER_DAY = 100;
const MAX_REPORT_BYTES = 2048;

/**
 * Runs a report through the gates in `docs/architecture/abuse-and-moderation.md`, with no database
 * write before a valid Turnstile token, and stores it as open. Reports stay available while
 * finds are paused, and a report never hides anything. Returns `recorded`, or `repeated` when this
 * network had already reported the chapter. Throws `FindRefusedError` when refused.
 */
export const acceptReport = async (
  env: Env,
  request: Request
): Promise<{ type: "recorded" | "repeated" }> => {
  if (Number(request.headers.get("Content-Length")) > MAX_REPORT_BYTES) {
    throw new FindRefusedError("invalid_report");
  }

  const token = readTurnstileToken(request);
  const network = await readNetwork(request, env.IP_HASH_SECRET);

  await verifyTurnstile(env, { token, ip: network.address, action: "report" });

  const now = nowInSeconds();

  await spendTurnstileToken(env.DB, token, now);
  await takeLimits(
    env.DB,
    [
      {
        bucket: `ip:${network.hash}:reports:day`,
        window: dayWindow(now),
        limit: REPORTS_PER_NETWORK_PER_DAY
      },
      { bucket: "reports:day", window: dayWindow(now), limit: REPORTS_PER_DAY }
    ],
    { refusal: "report_limit_reached", now }
  );

  const input = await parseReportInput(request);

  if (!(await isReportable(env.DB, input.eventId))) throw new FindRefusedError("chapter_not_found");

  return { type: (await insertReport(env.DB, input, network.hash)) ? "recorded" : "repeated" };
};
