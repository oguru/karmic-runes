import { type ReactNode } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { type GlyphName } from "@/models/glyphs/GlyphName";

import styles from "./EmptyState.module.css";

type EmptyStateProps = {
  glyph: GlyphName;
  heading: string;
  children: ReactNode;
};

/** A calm full-page message for an empty list, a missing page or a resting archive. */
export const EmptyState = ({ glyph, heading, children }: EmptyStateProps) => (
  <section className={styles.emptyState}>
    <div className={styles.glyph}>
      <Glyph name={glyph} />
    </div>
    <h1>{heading}</h1>
    {children}
  </section>
);
