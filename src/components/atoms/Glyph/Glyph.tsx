import { GLYPH_PATHS } from "@/constants/glyphs";
import { type GlyphName } from "@/models/glyphs/GlyphName";

import styles from "./Glyph.module.css";

type GlyphProps = {
  name: GlyphName;
};

/** A small hand-drawn icon, decorative only, drawn in the current text colour at the current font size. */
export const Glyph = ({ name }: GlyphProps) => (
  <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {GLYPH_PATHS[name].map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);
