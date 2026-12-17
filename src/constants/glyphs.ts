import { type GlyphName } from "@/models/glyphs/GlyphName";

/** Stroked paths on a 24 by 24 grid, one list per glyph. */
export const GLYPH_PATHS: Record<GlyphName, string[]> = {
  stone: ["M4 17c-1-5 2-10 7-10s8 4 7 9c-.5 2.5-3 3-7 3s-6.5-.5-7-2z", "M19 3v4", "M17 5h4"],
  compass: ["M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0", "M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"]
};
