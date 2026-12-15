import { TURNSTILE_SITE_KEY_META } from "@/constants/turnstile";

/**
 * The public Turnstile site key the Worker put in the page, or null when none is configured.
 */
export const readTurnstileSiteKey = () =>
  document.querySelector(`meta[name="${TURNSTILE_SITE_KEY_META}"]`)?.getAttribute("content") ??
  null;
