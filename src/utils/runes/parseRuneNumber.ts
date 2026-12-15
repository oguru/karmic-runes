const RUNE_NUMBER = /^[0-9]{1,9}$/;

/**
 * A rune number as written in an address or API path, or `null` when it cannot be one. Padded
 * numbers such as `008` are accepted so callers can redirect them to the canonical form.
 */
export const parseRuneNumber = (raw: string): number | null => {
  if (!RUNE_NUMBER.test(raw)) return null;

  const runeNumber = Number(raw);

  return runeNumber > 0 ? runeNumber : null;
};
