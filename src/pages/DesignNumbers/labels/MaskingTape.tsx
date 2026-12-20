import { NumberTape } from "@/components/atoms/NumberTape/NumberTape";

import { type LabelProps } from "../NumberConcept";

/** The live masking tape, at the size each place uses it. */
export const MaskingTape = ({ number, context }: LabelProps) => (
  <NumberTape number={number} pinned compact={context === "hero"} />
);
