import { isFlagSet } from "../lib/isFlagSet";
import { nowInSeconds } from "../lib/nowInSeconds";
import { expireRows } from "./expireRows";
import { purgeEntries } from "./purgeEntries";

/**
 * The daily cleanup and retention run. Logs the counts as one JSON line; with `CLEANUP_DRY_RUN`
 * set they are what the run would have removed and nothing is changed.
 */
export const runCleanup = async (env: Env) => {
  const dryRun = isFlagSet(env.CLEANUP_DRY_RUN);
  const now = nowInSeconds();
  const purged = await purgeEntries(env, now, dryRun);
  const expired = await expireRows(env.DB, now, dryRun);

  console.warn(JSON.stringify({ event: "cleanup", dryRun, ...purged, ...expired }));
};
