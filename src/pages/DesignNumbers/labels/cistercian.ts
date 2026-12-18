type Point = [number, number];

const STEM_X = 30;
const STEM_TOP = 8;
const UNIT = 28;
const REACH = 22;

/** The strokes of each digit in a quadrant, in a unit box with the stem on its left edge and the top at 0. */
const DIGIT_STROKES: Record<number, Point[][]> = {
  1: [
    [
      [0, 0],
      [1, 0]
    ]
  ],
  2: [
    [
      [0, 1],
      [1, 1]
    ]
  ],
  3: [
    [
      [0, 0],
      [1, 1]
    ]
  ],
  4: [
    [
      [0, 1],
      [1, 0]
    ]
  ],
  5: [
    [
      [0, 1],
      [1, 0],
      [0, 0]
    ]
  ],
  6: [
    [
      [1, 0],
      [1, 1]
    ]
  ],
  7: [
    [
      [0, 0],
      [1, 0],
      [1, 1]
    ]
  ],
  8: [
    [
      [0, 1],
      [1, 1],
      [1, 0]
    ]
  ],
  9: [
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1]
    ]
  ]
};

/** Which way each place's strokes are mirrored: units top right, tens top left, hundreds bottom right, thousands bottom left. */
const PLACES = [
  { flipX: false, flipY: false },
  { flipX: true, flipY: false },
  { flipX: false, flipY: true },
  { flipX: true, flipY: true }
];

export const CISTERCIAN_WIDTH = STEM_X * 2;
export const CISTERCIAN_HEIGHT = STEM_TOP * 2 + UNIT * 3;

/**
 * The medieval Cistercian numeral for 1 to 9999 as SVG path data: one vertical stem with a mark
 * for each digit hung from one of its four corners. It reads like a bind-rune.
 */
export const getCistercianPath = (value: number) => {
  const stemBottom = STEM_TOP + UNIT * 3;
  const strokes = [`M ${STEM_X} ${STEM_TOP} L ${STEM_X} ${stemBottom}`];

  String(value)
    .padStart(4, "0")
    .split("")
    .reverse()
    .forEach((character, place) => {
      const digit = Number(character);
      const { flipX, flipY } = PLACES[place];

      if (digit === 0) return;

      DIGIT_STROKES[digit].forEach((stroke) => {
        const points = stroke.map(([x, y]) => {
          const pointX = STEM_X + (flipX ? -x : x) * REACH;
          const pointY = flipY ? stemBottom - y * UNIT : STEM_TOP + y * UNIT;

          return `${pointX} ${pointY}`;
        });

        strokes.push(`M ${points.join(" L ")}`);
      });
    });

  return strokes.join(" ");
};
