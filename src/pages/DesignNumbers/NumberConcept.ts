import { type ComponentType } from "react";

import { type PebbleShape } from "@/models/ui/PebbleShape";

export type ConceptContext = "grid" | "header" | "hero";

export type LabelProps = {
  number: number;
  pebble: PebbleShape;
  context: ConceptContext;
};

export type HeroTagProps = {
  number: number;
  name: string;
};

export type TitleProps = {
  number: number;
  name: string;
  context: ConceptContext;
};

export type ConceptPick = {
  rank: number;
  reason: string;
};

/**
 * One way of showing a rune's number. `Behind` is drawn under the photograph and `Label` over it;
 * both fill the photograph's frame, which is where a label positions itself, and size themselves
 * in `em` from the frame's width. A concept that needs its own tag under a small hero stone
 * supplies `HeroTag`, one that hangs below the photograph in the grid asks for that room with
 * `gridSpace`, and one that lives in the words rather than on the photograph supplies `Title`,
 * which replaces the rune's name wherever it is shown as a heading. A concept among the three
 * strongest carries a `pick` with its rank and the reason it works.
 */
export type NumberConcept = {
  id: string;
  name: string;
  summary: string;
  rationale: string;
  watchFor: string;
  pick?: ConceptPick;
  gridSpace?: string;
  Behind?: ComponentType<LabelProps>;
  Label?: ComponentType<LabelProps>;
  HeroTag?: ComponentType<HeroTagProps>;
  Title?: ComponentType<TitleProps>;
};
