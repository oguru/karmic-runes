import { type PebbleShape } from "@/models/ui/PebbleShape";

import { type ConceptContext } from "../NumberConcept";

type Corner = { radiusX: number; radiusY: number };

type RimSpec = { font: number; ring: number; gap: number; middle: number };

const RIM_SPECS: Record<ConceptContext, RimSpec> = {
  grid: { font: 8.6, ring: 2, gap: 1.6, middle: Math.PI / 4 },
  header: { font: 7.6, ring: 1.7, gap: 1.6, middle: Math.PI / 4 },
  hero: { font: 15, ring: 6, gap: 2, middle: Math.PI / 6 }
};
const CAP_HEIGHT = 0.52;
const CHARACTER_WIDTH = 0.6;
const END_MARGIN = 0.12;
const MAX_TEXT_ANGLE = 0.95;
const corners = new Map<PebbleShape, Corner>();

/** The bottom-left corner radii of a pebble shape (as percentages of the frame), read from its design token. */
const readCorner = (pebble: PebbleShape) => {
  const cached = corners.get(pebble);

  if (cached) return cached;

  const token = getComputedStyle(document.documentElement).getPropertyValue(
    `--shape-pebble-${pebble}`
  );
  const [horizontal, vertical] = token
    .split("/")
    .map((radii) => radii.trim().split(/\s+/).map(parseFloat));
  const corner = { radiusX: horizontal[3], radiusY: vertical[3] };

  corners.set(pebble, corner);

  return corner;
};

/**
 * The curves that run just outside a pebble's bottom-left edge, in a 0 to 100 box: the baseline the
 * inscription is written along, the length it is set to, and the two hairlines either side of it.
 * `angle` runs from the left edge (0) to the bottom edge (a quarter turn). Long numbers shrink to
 * stay on the corner.
 */
export const getRimGeometry = (
  pebble: PebbleShape,
  context: ConceptContext,
  characters: number
) => {
  const { font: preferredFont, ring, gap, middle } = RIM_SPECS[context];
  const { radiusX, radiusY } = readCorner(pebble);
  const meanRadius = (radiusX + radiusY) / 2;
  const reach = meanRadius + ring + gap + preferredFont * CAP_HEIGHT;
  const font = Math.min(preferredFont, (MAX_TEXT_ANGLE * reach) / (characters * CHARACTER_WIDTH));
  const baseline = ring + gap + font * CAP_HEIGHT;
  const rule = baseline - font * CAP_HEIGHT * 0.5;
  const length = characters * CHARACTER_WIDTH * font;

  const pointAt = (offset: number, angle: number) =>
    `${(radiusX - (radiusX + offset) * Math.cos(angle)).toFixed(2)} ${(100 - radiusY + (radiusY + offset) * Math.sin(angle)).toFixed(2)}`;
  const clampAngle = (angle: number) =>
    Math.min(Math.PI / 2 - END_MARGIN, Math.max(END_MARGIN, angle));
  const arc = (offset: number, from: number, to: number) =>
    `M ${pointAt(offset, clampAngle(from))} A ${radiusX + offset} ${radiusY + offset} 0 0 0 ${pointAt(offset, clampAngle(to))}`;

  const textAngle = length / (meanRadius + baseline);
  const padding = (font * 0.8) / (meanRadius + baseline);
  const start = middle - textAngle / 2;
  const end = middle + textAngle / 2;

  return {
    font,
    length,
    text: arc(baseline, start - 0.1, end + 0.1),
    before: arc(rule, 0, start - padding),
    after: arc(rule, end + padding, Math.PI / 2)
  };
};
