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

const TRAIL_DOTS = [
  {
    d: "M806 943C809 940 815 934 821 928C827 923 834 916 840 910C847 903 855 896 861 889C868 882 876 874 882 867C888 859 895 852 899 844C904 837 909 830 911 823C914 817 916 810 916 804C915 799 913 793 909 788C905 783 898 778 891 773C884 768 875 763 866 758C857 754 846 749 836 745C826 740 811 733 806 731",
    className: styles.dotsNear
  },
  {
    d: "M806 731C802 729 789 724 782 720C775 717 768 713 763 709C757 706 753 702 750 698C747 695 745 691 745 687C744 684 746 680 748 676C750 673 753 669 757 665C761 662 765 658 771 655C776 651 782 648 787 644C793 641 800 637 806 634C812 630 819 627 824 624C830 620 836 617 841 613C846 610 853 605 855 603",
    className: styles.dotsMid
  },
  {
    d: "M855 603C857 602 861 597 863 595C866 592 867 589 868 586C869 583 869 579 870 576C870 573 870 570 870 566C870 563 869 560 869 557C868 553 867 550 866 547C865 544 864 541 863 538C862 535 860 532 859 529C858 526 857 523 855 520C854 518 853 515 852 513C851 511 850 509 849 507C849 505 848 503 848 502",
    className: styles.dotsFar
  }
];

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

/**
 * The dusk landscape behind the home page hero: layered hills, a winding trail and a cairn on the
 * far ridge. Decorative only; the parent draws the runes along the trail.
 */
export const HeroScene = () => (
  <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="hero-moon-halo">
        <stop className={styles.moonHaloStart} offset="0.25" />
        <stop className={styles.haloEnd} offset="1" />
      </radialGradient>
      <radialGradient id="hero-cairn-glow">
        <stop className={styles.cairnGlowStart} offset="0" />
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
    </defs>
    <g className={styles.moon}>
      <circle cx="1030" cy="140" r="240" fill="url(#hero-moon-halo)" />
      <circle className={styles.moonDisc} cx="1030" cy="140" r="58" />
      <circle className={styles.moonCrater} cx="1012" cy="126" r="11" />
      <circle className={styles.moonCrater} cx="1048" cy="158" r="8" />
      <circle className={styles.moonCrater} cx="1040" cy="120" r="5" />
    </g>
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
    <ellipse className={styles.mist} cx="420" cy="612" rx="560" ry="30" />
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
    <ellipse className={styles.mist} cx="1240" cy="660" rx="520" ry="28" />
    <g className={styles.trail}>
      {TRAIL_SEGMENTS.map(({ d, width }) => (
        <path key={d} className={styles.trailBody} d={d} strokeWidth={width} />
      ))}
      {TRAIL_DOTS.map(({ d, className }) => (
        <path key={d} className={className} d={d} />
      ))}
    </g>
    <g className={styles.cairn} transform="translate(850 494) scale(1.35)">
      <circle className={styles.cairnGlow} cx="0" cy="-44" r="150" fill="url(#hero-cairn-glow)" />
      <ellipse className={styles.cairnStone} cx="0" cy="-9" rx="37" ry="14" />
      <ellipse className={styles.cairnStone} cx="3" cy="-27" rx="28" ry="11" />
      <ellipse className={styles.cairnStone} cx="-1" cy="-42" rx="21" ry="9" />
      <ellipse className={styles.cairnStone} cx="1" cy="-55" rx="14" ry="7" />
      <path className={styles.cairnRune} d="M1-62v12M1-58l4-4M1-53l4-4" />
    </g>
    <path
      className={styles.nearHill}
      d="M0 744C130 706 270 714 390 772C490 820 560 876 640 900H0z"
    />
    <path
      className={styles.nearHill}
      d="M1600 724C1470 692 1330 722 1210 786C1130 830 1050 876 980 900H1600z"
    />
    {TUFTS.map(([x, y]) => (
      <use key={x} className={styles.tuft} href="#hero-tuft" transform={`translate(${x} ${y})`} />
    ))}
    {FLOWERS.map(({ x, y, className }) => (
      <circle key={x} className={className} cx={x} cy={y} r="4.5" />
    ))}
  </svg>
);
