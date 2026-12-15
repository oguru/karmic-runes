import { TURNSTILE_SCRIPT_URL } from "@/constants/turnstile";

import { type TurnstileApi } from "./TurnstileApi";

let loading: Promise<TurnstileApi> | null = null;

const injectScript = () =>
  new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");

    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile is unavailable"));
    script.onerror = () => reject(new Error("Turnstile could not be loaded"));
    document.head.append(script);
  });

/**
 * Loads Cloudflare's Turnstile script once, on first use, and resolves with its API. A failed load
 * is forgotten so the next call tries again.
 */
export const loadTurnstile = () => {
  loading ??= injectScript().catch((error: unknown) => {
    loading = null;

    throw error;
  });

  return loading;
};
