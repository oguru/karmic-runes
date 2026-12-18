import { type PebbleShape } from "@/models/ui/PebbleShape";

export type MockStoneArt = "moss" | "tide" | "frost";

export type MockStone = {
  number: number;
  name: string;
  tagline: string;
  whereabouts: string;
  art: MockStoneArt;
  pebble: PebbleShape;
  heroSize: number;
};

/** Three runes that differ on purpose: a dark photograph, a mid one and a pale one; one, two and three digits. */
export const MOCK_STONES: MockStone[] = [
  {
    number: 7,
    name: "Fernlight",
    tagline: "Glows a little after dusk",
    whereabouts: "Last seen at Library steps",
    art: "moss",
    pebble: 3,
    heroSize: 148
  },
  {
    number: 24,
    name: "Saltwind",
    tagline: "Always a little damp",
    whereabouts: "Waiting to be released",
    art: "tide",
    pebble: 1,
    heroSize: 190
  },
  {
    number: 108,
    name: "Frostbell",
    tagline: "Rings only in winter",
    whereabouts: "Last seen at Hollin Hill",
    art: "frost",
    pebble: 4,
    heroSize: 118
  }
];
