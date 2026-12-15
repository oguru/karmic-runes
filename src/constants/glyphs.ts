import { type GlyphName } from "@/models/glyphs/GlyphName";

/** Stroked paths on a 24 by 24 grid, one list per glyph. */
export const GLYPH_PATHS: Record<GlyphName, string[]> = {
  earth: ["M3 19 9 8l4 6 3-4 5 9z"],
  water: ["M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"],
  fire: ["M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 3-5.5.2 1.5 1 2.5 2 2.5 0-2-.5-4 1-8z"],
  air: ["M3 9h11a3 3 0 1 0-3-3", "M3 14h15a3 3 0 1 1-3 3", "M3 19h6"],
  aether: ["M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9z"],
  stone: ["M4 17c-1-5 2-10 7-10s8 4 7 9c-.5 2.5-3 3-7 3s-6.5-.5-7-2z", "M19 3v4", "M17 5h4"],
  compass: ["M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0", "M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"]
};
