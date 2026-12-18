import { Seal } from "@/components/atoms/Seal/Seal";

import { type ConceptContext, type LabelProps } from "../NumberConcept";

const SEAL_SIZES = { grid: "medium", header: "large", hero: "small" } as const satisfies Record<
  ConceptContext,
  "small" | "medium" | "large"
>;

/** The live wax seal, at the size each place uses it. */
export const CurrentLabel = ({ number, context }: LabelProps) => (
  <Seal number={number} size={SEAL_SIZES[context]} pinned />
);
