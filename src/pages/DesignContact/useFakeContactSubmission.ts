import { useEffect, useRef, useState } from "react";

import { type ContactSubmission } from "@/models/contact/ContactSubmission";

const PRETEND_SENDING_MS = 900;
const AUTO_SEND_DELAY_MS = 600;

/**
 * A send that goes nowhere: it waits a moment as the real one would, then reports success. With
 * `autoSend` it sends itself after a short look at the empty form, so a concept's sent state can
 * be watched arriving (the real transition, not a page that starts already finished) without
 * writing a note first.
 */
export const useFakeContactSubmission = (autoSend: boolean): ContactSubmission => {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const timer = useRef<number>(undefined);

  useEffect(() => {
    if (autoSend) timer.current = window.setTimeout(() => setSent(true), AUTO_SEND_DELAY_MS);

    return () => window.clearTimeout(timer.current);
  }, [autoSend]);

  const send = () => {
    setSending(true);

    return new Promise<void>((resolve) => {
      timer.current = window.setTimeout(() => {
        setSending(false);
        setSent(true);
        resolve();
      }, PRETEND_SENDING_MS);
    });
  };

  return { send, sending, sent, failure: null, canSend: !sending };
};
