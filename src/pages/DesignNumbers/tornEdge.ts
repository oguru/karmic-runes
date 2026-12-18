import { createRandom } from "./createRandom";

type Edge = "top" | "right" | "bottom" | "left";

type TornEdgeOptions = {
  seed: number;
  aspect: number;
  torn: readonly Edge[];
  bite: number;
  step: number;
  inset?: number;
};

/**
 * A clip path, in a shape's own 0 to 1 coordinates, for a rectangle whose chosen edges are torn:
 * `bite` is how deep a tear can reach (as a fraction of the height) and `step` how far apart its
 * teeth are. `aspect` is width over height, which keeps the teeth the same size on every side.
 */
export const tornPath = ({ seed, aspect, torn, bite, step, inset = 0 }: TornEdgeOptions) => {
  const random = createRandom(seed);
  const biteY = bite;
  const biteX = bite / aspect;
  const points: Array<[number, number]> = [];

  const walk = (edge: Edge, at: (along: number, depth: number) => [number, number]) => {
    const isTorn = torn.includes(edge);
    let along = 0;

    while (along < 1) {
      points.push(at(along, isTorn ? random() : 0));
      along += isTorn ? step * (0.5 + random()) : 1;
    }
  };

  walk("top", (along, depth) => [along, depth * biteY + inset]);
  walk("right", (along, depth) => [1 - depth * biteX - inset, along]);
  walk("bottom", (along, depth) => [1 - along, 1 - depth * biteY - inset]);
  walk("left", (along, depth) => [depth * biteX + inset, 1 - along]);

  return `${points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(3)} ${y.toFixed(3)}`).join(" ")} Z`;
};
