import { type PublicImage } from "@/models/stones/PublicImage";

export type PublicStoneSummary = {
  id: number;
  name: string | null;
  tagline: string | null;
  element: string | null;
  rarity: string | null;
  featured: boolean;
  whereabouts: string;
  portraits: PublicImage[];
};
