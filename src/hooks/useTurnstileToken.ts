import { useState } from "react";

/**
 * The single-use token a `TurnstileWidget` reports. After the token has been spent, `renew` clears
 * it and changes `round`, which the widget takes as its `key` to run the check again.
 */
export const useTurnstileToken = () => {
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  const renew = () => {
    setToken(null);
    setRound((current) => current + 1);
  };

  return { token, round, setToken, renew };
};
