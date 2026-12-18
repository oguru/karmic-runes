import { useId } from "react";

import photo from "@/components/atoms/StonePhoto/StonePhoto.module.css";
import { DEFAULT_PHOTO_VIEW } from "@/constants/photoView";
import { type PublicImage } from "@/models/stones/PublicImage";
import { type PebbleShape } from "@/models/ui/PebbleShape";
import pebbles from "@/styles/pebbles.module.css";
import { classNames } from "@/utils/view/classNames";
import { getPhotoFraming } from "@/utils/view/images";

import { createRandom } from "./createRandom";
import styles from "./MockStonePhoto.module.css";
import { type MockStoneArt } from "./mockStones";

type MockStonePhotoProps = {
  art: MockStoneArt;
  pebble: PebbleShape;
};

type Speck = { x: number; y: number; rx: number; ry: number; turn: number; tone: 0 | 1 | 2 };

const ART_SIZE = 400;
const STONE_PATH =
  "M 78 210 C 70 128 140 82 212 88 C 292 94 336 152 326 228 C 316 300 252 340 184 332 C 118 324 84 280 78 210 Z";
const STONE_TURN: Record<MockStoneArt, number> = { moss: -14, tide: 9, frost: -4 };
const TONE_CLASSES = [styles.toneLight, styles.toneSoft, styles.toneDark];
const MOCK_IMAGE: PublicImage = {
  id: "mock",
  alt: null,
  width: ART_SIZE,
  height: ART_SIZE,
  view: DEFAULT_PHOTO_VIEW
};
const { style: FRAMING } = getPhotoFraming(MOCK_IMAGE, true);

const scatter = (seed: number, count: number, minRadius: number, maxRadius: number): Speck[] => {
  const random = createRandom(seed);

  return Array.from({ length: count }, () => {
    const radius = minRadius + random() * (maxRadius - minRadius);

    return {
      x: random() * ART_SIZE,
      y: random() * ART_SIZE,
      rx: radius,
      ry: radius * (0.55 + random() * 0.45),
      turn: random() * 180,
      tone: Math.floor(random() * 3) as Speck["tone"]
    };
  });
};

const spiralPath = (turns: number, growth: number) => {
  const steps = Math.round(turns * 28);

  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * turns * Math.PI * 2;
    const radius = 4 + angle * growth;

    return `${step === 0 ? "M" : "L"} ${(200 + radius * Math.cos(angle)).toFixed(1)} ${(212 + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
};

const wavePath = (row: number) =>
  `M ${118 + (row % 2) * 22} ${176 + row * 38} ${"a 22 22 0 0 1 44 0 ".repeat(5)}`;

const snowflakePath = () =>
  Array.from({ length: 6 }, (_, spoke) => {
    const angle = (spoke * 60 - 90) * (Math.PI / 180);
    const along = (distance: number, bend = 0, reach = 0) =>
      `${(204 + distance * Math.cos(angle) + reach * Math.cos(angle + bend)).toFixed(1)} ${(214 + distance * Math.sin(angle) + reach * Math.sin(angle + bend)).toFixed(1)}`;

    return [
      `M 204 214 L ${along(78)}`,
      `M ${along(46)} L ${along(46, 0.8, 22)}`,
      `M ${along(46)} L ${along(46, -0.8, 22)}`,
      `M ${along(62)} L ${along(62, 0.8, 14)}`,
      `M ${along(62)} L ${along(62, -0.8, 14)}`
    ].join(" ");
  }).join(" ");

const GROUND: Record<MockStoneArt, Speck[]> = {
  moss: scatter(11, 72, 6, 26),
  tide: scatter(23, 64, 10, 30),
  frost: scatter(37, 46, 14, 40)
};
const SPIRAL = spiralPath(2.6, 4.6);
const WAVES = [0, 1, 2].map(wavePath);
const SNOWFLAKE = snowflakePath();

const Motif = ({ art }: { art: MockStoneArt }) => {
  if (art === "moss") {
    return (
      <>
        <path d={SPIRAL} className={styles.paintLine} />
        {[0, 1, 2, 3, 4].map((dot) => (
          <circle
            key={dot}
            cx={200 + 104 * Math.cos(((200 + dot * 35) * Math.PI) / 180)}
            cy={212 + 92 * Math.sin(((200 + dot * 35) * Math.PI) / 180)}
            r="7"
            className={styles.paintFill}
          />
        ))}
      </>
    );
  }

  if (art === "tide") {
    return (
      <>
        {WAVES.map((wave) => (
          <path key={wave} d={wave} className={styles.paintLine} />
        ))}
        <circle cx="262" cy="136" r="15" className={styles.paintFill} />
      </>
    );
  }

  return (
    <>
      <path d={SNOWFLAKE} className={styles.paintLine} />
      <circle cx="204" cy="214" r="9" className={styles.paintFill} />
    </>
  );
};

/**
 * A stand-in for a photograph of a painted stone, framed exactly as `StonePhoto` frames a real one
 * (pebble outline, paper ring, shadow), so a label can be judged against something with a pale,
 * mid or dark ground. Used only by the number label explorations.
 */
export const MockStonePhoto = ({ art, pebble }: MockStonePhotoProps) => {
  const id = useId();
  const clipId = `${id}-clip`;
  const grainId = `${id}-grain`;
  const blurId = `${id}-blur`;
  const shadeId = `${id}-shade`;
  const turn = STONE_TURN[art];

  return (
    <div
      className={classNames(photo.frame, photo.pebble, pebbles.pebble, styles[art])}
      data-pebble={pebble}
    >
      <div className={photo.window} style={FRAMING}>
        <div className={photo.view}>
          <svg
            className={photo.image}
            viewBox={`0 0 ${ART_SIZE} ${ART_SIZE}`}
            role="img"
            aria-label="A painted stone"
          >
            <defs>
              <filter id={grainId} x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <filter id={blurId}>
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <clipPath id={clipId}>
                <path d={STONE_PATH} />
              </clipPath>
              <radialGradient id={shadeId} cx="0.36" cy="0.3" r="0.85">
                <stop offset="0" className={styles.stopLight} />
                <stop offset="0.5" className={styles.stopMid} />
                <stop offset="1" className={styles.stopDark} />
              </radialGradient>
            </defs>
            <rect width={ART_SIZE} height={ART_SIZE} className={styles.ground} />
            {GROUND[art].map((speck, index) => (
              <ellipse
                key={index}
                cx={speck.x}
                cy={speck.y}
                rx={speck.rx}
                ry={speck.ry}
                transform={`rotate(${speck.turn.toFixed(0)} ${speck.x.toFixed(0)} ${speck.y.toFixed(0)})`}
                className={classNames(styles.speck, TONE_CLASSES[speck.tone])}
              />
            ))}
            <rect
              width={ART_SIZE}
              height={ART_SIZE}
              filter={`url(#${grainId})`}
              className={styles.groundGrain}
            />
            <g transform={`rotate(${turn} 202 212)`}>
              <path
                d={STONE_PATH}
                transform="translate(14 22)"
                filter={`url(#${blurId})`}
                className={styles.castShadow}
              />
              <path d={STONE_PATH} fill={`url(#${shadeId})`} />
              <g clipPath={`url(#${clipId})`}>
                <rect
                  width={ART_SIZE}
                  height={ART_SIZE}
                  filter={`url(#${grainId})`}
                  className={styles.stoneGrain}
                />
                <g className={styles.painted}>
                  <Motif art={art} />
                </g>
                <ellipse cx="152" cy="132" rx="58" ry="24" className={styles.sheen} />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
