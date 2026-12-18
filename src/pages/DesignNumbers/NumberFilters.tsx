import styles from "./NumberFilters.module.css";
import { tornPath } from "./tornEdge";

const SCRAP = { aspect: 1.7, torn: ["bottom", "left"], bite: 0.075, step: 0.07 } as const;
const SCRAP_FIBRE = tornPath({ ...SCRAP, seed: 7 });
const SCRAP_SHEET = tornPath({ ...SCRAP, seed: 19, inset: 0.018 });

/**
 * Hidden SVG definitions shared by the label explorations: torn paper outlines as clip paths
 * (`dn-scrap-fibre`, `dn-scrap-sheet`), and the ink and paint roughness filters (`dn-ink`,
 * `dn-stamp`, `dn-paint`) that stop flat shapes looking printed by a screen.
 */
export const NumberFilters = () => (
  <svg className={styles.filters} width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="dn-scrap-fibre" clipPathUnits="objectBoundingBox">
        <path d={SCRAP_FIBRE} />
      </clipPath>
      <clipPath id="dn-scrap-sheet" clipPathUnits="objectBoundingBox">
        <path d={SCRAP_SHEET} />
      </clipPath>
      <filter id="dn-ink" x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.05"
          numOctaves="2"
          seed="2"
          result="wobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="wobble"
          scale="1.6"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <filter id="dn-stamp" x="-8%" y="-15%" width="116%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.06"
          numOctaves="2"
          seed="5"
          result="wobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="wobble"
          scale="2.4"
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="2"
          seed="9"
          result="speckle"
        />
        <feColorMatrix
          in="speckle"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 6 -1.9"
          result="holes"
        />
        <feComposite in="rough" in2="holes" operator="in" />
      </filter>
      <filter id="dn-wash" x="-25%" y="-25%" width="150%" height="150%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.045"
          numOctaves="3"
          seed="8"
          result="edge"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="edge"
          scale="12"
          xChannelSelector="R"
          yChannelSelector="G"
          result="shape"
        />
        <feMorphology in="shape" operator="erode" radius="2.2" result="core" />
        <feComposite in="shape" in2="core" operator="out" result="rim" />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.11"
          numOctaves="3"
          seed="21"
          result="mottle"
        />
        <feColorMatrix
          in="mottle"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.7 -0.25"
          result="pigment"
        />
        <feComposite in="core" in2="pigment" operator="in" result="body" />
        <feMerge>
          <feMergeNode in="body" />
          <feMergeNode in="rim" />
        </feMerge>
      </filter>
      <filter id="dn-paint" x="-8%" y="-15%" width="116%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.045"
          numOctaves="2"
          seed="3"
          result="wobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="wobble"
          scale="1.8"
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.7"
          numOctaves="2"
          seed="14"
          result="speckle"
        />
        <feColorMatrix
          in="speckle"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -1.15"
          result="holes"
        />
        <feComposite in="rough" in2="holes" operator="in" />
      </filter>
    </defs>
  </svg>
);
