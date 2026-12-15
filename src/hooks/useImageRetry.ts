import { useState } from "react";

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 3000;

/**
 * Lets an image that failed to load try again a few times. A photograph can be missing from the
 * region's KV copy for a short while after it is stored, so `attempt` is meant as the image's
 * `key`: a new key makes the browser ask again.
 */
export const useImageRetry = () => {
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    if (attempt >= MAX_RETRIES) return;

    setTimeout(() => setAttempt((current) => current + 1), RETRY_DELAY_MS);
  };

  return { attempt, retry };
};
