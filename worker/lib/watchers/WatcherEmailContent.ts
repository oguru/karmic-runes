/** Everything the text and HTML of a "your rune has been found" email say, already in words. */
export type WatcherEmailContent = {
  title: string;
  runeLabel: string | null;
  tagline: string | null;
  place: string | null;
  portrait: { url: string; alt: string } | null;
  runeUrl: string;
  stopUrl: string;
  preheader: string;
};
