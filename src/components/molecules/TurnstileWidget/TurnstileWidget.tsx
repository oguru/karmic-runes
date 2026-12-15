import { useEffect, useEffectEvent, useRef, useState } from "react";

import { type TurnstileAction } from "@/models/turnstile/TurnstileAction";
import { loadTurnstile } from "@/utils/turnstile/loadTurnstile";
import { readTurnstileSiteKey } from "@/utils/turnstile/readTurnstileSiteKey";

type TurnstileWidgetProps = {
  action: TurnstileAction;
  onToken: (token: string | null) => void;
};

const LOAD_FAILURE = "The verification check could not load. Check your connection and reload.";

/**
 * Cloudflare's Turnstile check. It reports a single-use token once the visitor passes, and null
 * when that token expires or the check fails. Mount it again (change its `key`) to get a new token.
 */
export const TurnstileWidget = ({ action, onToken }: TurnstileWidgetProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const siteKey = readTurnstileSiteKey();
  const reportToken = useEffectEvent(onToken);

  useEffect(() => {
    if (!siteKey) return;

    let widgetId: string | null = null;
    let removed = false;

    loadTurnstile()
      .then((turnstile) => {
        if (removed || !container.current) return;

        widgetId = turnstile.render(container.current, {
          sitekey: siteKey,
          action,
          "refresh-expired": "auto",
          callback: (token) => reportToken(token),
          "expired-callback": () => reportToken(null),
          "error-callback": () => reportToken(null)
        });
      })
      .catch(() => setLoadFailed(true));

    return () => {
      removed = true;

      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [action, siteKey]);

  return (
    <>
      <div ref={container} />
      {(loadFailed || !siteKey) && <p role="alert">{LOAD_FAILURE}</p>}
    </>
  );
};
