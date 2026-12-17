import { type PublicImage } from "@/models/stones/PublicImage";
import { type PebbleShape } from "@/models/ui/PebbleShape";

export type PublicStoneSummary = {
  id: number;
  name: string | null;
  tagline: string | null;
  featured: boolean;
  pebble: PebbleShape | null;
  whereabouts: string;
  portraits: PublicImage[];
};
