import { type CSSProperties } from "react";

import styles from "./HeroScene.module.css";

const TRAIL_SEGMENTS = [
  { d: "M800 950L823 926", width: 148 },
  { d: "M823 926L859 891", width: 135 },
  { d: "M859 891L894 853", width: 116 },
  { d: "M894 853L914 816", width: 99 },
  { d: "M914 816L907 786", width: 92 },
  { d: "M907 786L869 760", width: 87 },
  { d: "M869 760L816 736", width: 74 },
  { d: "M816 736L769 713", width: 61 },
  { d: "M769 713L745 690", width: 51 },
  { d: "M745 690L755 667", width: 49 },
  { d: "M755 667L786 645", width: 43 },
  { d: "M786 645L824 624", width: 35 },
  { d: "M824 624L856 602", width: 27 },
  { d: "M856 602L869 581", width: 24 },
  { d: "M869 581L869 558", width: 22 },
  { d: "M869 558L862 535", width: 16 },
  { d: "M862 535L853 516", width: 10 },
  { d: "M853 516L848 502", width: 6 }
];

type TrailDotStyle = CSSProperties & { "--dot-phase": number };

const TRAIL_DOT_COUNT = 48;

const TRAIL_DOT_STYLES = Array.from({ length: TRAIL_DOT_COUNT }, (_, index): TrailDotStyle => ({
  "--dot-phase": index / TRAIL_DOT_COUNT
}));

const FAR_TREES = [
  [40, 566, 0.9],
  [95, 561, 1.2],
  [150, 558, 0.8],
  [215, 555, 1.1],
  [290, 552, 1],
  [350, 549, 0.85],
  [420, 545, 1.25],
  [485, 540, 0.9],
  [560, 530, 1.2],
  [620, 522, 0.8],
  [690, 511, 1.1],
  [740, 505, 1],
  [960, 502, 0.85],
  [1020, 509, 1.25],
  [1085, 517, 0.9],
  [1150, 526, 1.2],
  [1230, 536, 0.8],
  [1300, 542, 1.1],
  [1370, 544, 1],
  [1440, 544, 0.85],
  [1510, 543, 1.25],
  [1570, 543, 0.9]
];

const MID_TREES = [
  [60, 654, 1.2],
  [130, 642, 1.6],
  [215, 632, 1.35],
  [300, 628, 1.8],
  [390, 629, 1.4],
  [470, 635, 1.1],
  [540, 642, 1.5],
  [1060, 612, 1.2],
  [1150, 612, 1.6],
  [1230, 617, 1.35],
  [1330, 628, 1.8],
  [1420, 638, 1.4],
  [1500, 643, 1.1],
  [1565, 641, 1.5]
];

const TUFTS = [
  [30, 739],
  [90, 728],
  [150, 724],
  [215, 726],
  [280, 737],
  [345, 756],
  [410, 784],
  [470, 817],
  [1575, 722],
  [1515, 715],
  [1450, 716],
  [1385, 725],
  [1320, 743],
  [1255, 767],
  [1190, 801]
];

const FLOWERS = [
  { x: 118, y: 738, className: styles.flowerLantern },
  { x: 246, y: 742, className: styles.flowerPaper },
  { x: 372, y: 776, className: styles.flowerBerry },
  { x: 1484, y: 730, className: styles.flowerPaper },
  { x: 1352, y: 742, className: styles.flowerLantern },
  { x: 1226, y: 783, className: styles.flowerBerry }
];

const GROUND_TILES = [
  { id: "left", transform: "scale(-1 1)" },
  { id: "centre", transform: undefined },
  { id: "right", transform: "translate(3200 0) scale(-1 1)" }
];

const KARMA_TRANSFORM = "translate(850 430)";

type GroundLayerProps = { href: string };

const GroundLayer = ({ href }: GroundLayerProps) =>
  GROUND_TILES.map(({ id, transform }) => <use key={id} href={href} transform={transform} />);

/**
 * The dusk landscape behind the home page hero: layered hills, a winding trail and a faint,
 * slowly turning yin-yang (karma) rising behind the far ridge where the trail ends. Decorative
 * only; the parent draws the runes along the trail.
 *
 * The view is centred on the trail (x 850) so the scene can be anchored by its trail, and the hills
 * are tiled mirrored either side so the ground continues however far the scene is shifted.
 */
export const HeroScene = () => (
  <svg className={styles.scene} viewBox="50 0 1600 900" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="hero-moon-halo">
        <stop className={styles.moonHaloStart} offset="0.25" />
        <stop className={styles.haloEnd} offset="1" />
      </radialGradient>
      <radialGradient id="hero-karma-glow">
        <stop className={styles.karmaGlowStart} offset="0" />
        <stop className={styles.haloEnd} offset="1" />
      </radialGradient>
      <symbol id="hero-pine" overflow="visible">
        <path d="M0-46 13-14H7L18 8H-18L-7-14H-13zM-2 8h4v8h-4z" />
      </symbol>
      <symbol id="hero-oak" overflow="visible">
        <path d="M-3 0v-16h6V0z" />
        <ellipse cx="0" cy="-30" rx="17" ry="20" />
        <ellipse cx="-9" cy="-22" rx="11" ry="12" />
        <ellipse cx="9" cy="-23" rx="11" ry="12" />
      </symbol>
      <symbol id="hero-tuft" overflow="visible">
        <path d="M0 0q-4-12-9-16M0 0q0-15-1-21M0 0q5-11 11-14" />
      </symbol>
      <g id="hero-far-ground">
        <path
          className={styles.farRidge}
          d="M0 566C180 546 330 552 500 534C640 518 740 496 850 490C960 496 1060 508 1180 526C1330 548 1460 536 1600 540V900H0z"
        />
        {FAR_TREES.map(([x, y, scale]) => (
          <use
            key={x}
            className={styles.farTree}
            href="#hero-pine"
            transform={`translate(${x} ${y}) scale(${scale})`}
          />
        ))}
      </g>
      <g id="hero-mid-ground">
        <path
          className={styles.midHill}
          d="M0 660C150 622 300 612 460 626C600 640 720 650 850 626C1000 600 1140 596 1300 616C1440 636 1530 640 1600 628V900H0z"
        />
        {MID_TREES.map(([x, y, scale]) => (
          <use
            key={x}
            className={styles.midTree}
            href="#hero-oak"
            transform={`translate(${x} ${y}) scale(${scale})`}
          />
        ))}
      </g>
      <g id="hero-near-ground">
        <path
          className={styles.nearHill}
          d="M0 744C130 706 270 714 390 772C490 820 560 876 640 900H0z"
        />
        <path
          className={styles.nearHill}
          d="M1600 724C1470 692 1330 722 1210 786C1130 830 1050 876 980 900H1600z"
        />
        {TUFTS.map(([x, y]) => (
          <use
            key={x}
            className={styles.tuft}
            href="#hero-tuft"
            transform={`translate(${x} ${y})`}
          />
        ))}
        {FLOWERS.map(({ x, y, className }) => (
          <circle key={x} className={className} cx={x} cy={y} r="4.5" />
        ))}
      </g>
    </defs>
    <g className={styles.moon}>
      <circle cx="1030" cy="140" r="240" fill="url(#hero-moon-halo)" />
      <circle className={styles.moonDisc} cx="1030" cy="140" r="58" />
      <circle className={styles.moonCrater} cx="1012" cy="126" r="11" />
      <circle className={styles.moonCrater} cx="1048" cy="158" r="8" />
      <circle className={styles.moonCrater} cx="1040" cy="120" r="5" />
    </g>
    <g transform={KARMA_TRANSFORM}>
      <g className={styles.karmaSymbol}>
        <circle className={styles.karmaLight} r="72" />
        <path
          className={styles.karmaDark}
          d="M0-72A72 72 0 0 1 0 72A36 36 0 0 1 0 0A36 36 0 0 0 0-72z"
        />
        <circle className={styles.karmaDark} cy="-36" r="12" />
        <circle className={styles.karmaLight} cy="36" r="12" />
      </g>
    </g>
    <GroundLayer href="#hero-far-ground" />
    <ellipse className={styles.mist} cx="420" cy="612" rx="560" ry="30" />
    <GroundLayer href="#hero-mid-ground" />
    <ellipse className={styles.mist} cx="1240" cy="660" rx="520" ry="28" />
    <g className={styles.trail}>
      {TRAIL_SEGMENTS.map(({ d, width }) => (
        <path key={d} className={styles.trailBody} d={d} strokeWidth={width} />
      ))}
      {TRAIL_DOT_STYLES.map((style, index) => (
        <g key={index} className={styles.dot} style={style}>
          <circle className={styles.dotBody} r="3.5" />
        </g>
      ))}
    </g>
    <g transform={KARMA_TRANSFORM}>
      <circle className={styles.karmaGlow} r="200" fill="url(#hero-karma-glow)" />
    </g>
    <GroundLayer href="#hero-near-ground" />
  </svg>
);
