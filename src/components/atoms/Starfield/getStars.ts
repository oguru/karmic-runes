export type StarBehaviour = 1 | 2 | 3 | 4;

export type Star = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  warm: boolean;
  behaviour: StarBehaviour | undefined;
  phase: number;
};

const MIN_GAP = 2.2;
const PLACEMENT_ATTEMPTS = 12;
const STEADY_SHARE = 0.4;
const WARM_SHARE = 0.18;
const BEHAVIOURS = [1, 2, 3, 4] as const satisfies StarBehaviour[];
const PHASE_COUNT = 8;

const createRandom = (seed: number) => {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;

    let mixed = Math.imul(state ^ (state >>> 15), state | 1);

    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Scatters stars across a unit-percentage sky, the same way for the same seed. Positions are
 * random but never sit on top of one another and sizes are mostly tiny with a few bright ones.
 * Some stars stay steady; the rest each follow one of a few behaviours (see the stylesheet) at one
 * of several phases, so the sky is never in step.
 */
export const getStars = (count: number, seed: number): Star[] => {
  const random = createRandom(seed);
  const stars: Star[] = [];

  while (stars.length < count) {
    let x = 0;
    let y = 0;

    for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
      x = random() * 100;
      y = random() ** 1.4 * 100;

      if (stars.every((star) => Math.hypot(star.x - x, star.y - y) >= MIN_GAP)) break;
    }

    stars.push({
      x,
      y,
      radius: 0.8 + random() ** 3 * 1.6,
      opacity: 0.5 + random() * 0.5,
      warm: random() < WARM_SHARE,
      behaviour:
        random() < STEADY_SHARE ? undefined : BEHAVIOURS[Math.floor(random() * BEHAVIOURS.length)],
      phase: Math.floor(random() * PHASE_COUNT)
    });
  }

  return stars;
};
