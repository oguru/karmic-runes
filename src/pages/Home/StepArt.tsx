import styles from "./StepArt.module.css";

const STONE_RUNE = "M0-9v18M0-3l7-7M0 4l7-7";

/** A painted stone peeking out from under a fern leaf in the grass. */
export const FindArt = () => (
  <svg className={styles.art} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
    <path className={styles.ground} d="M4 130C40 112 82 120 102 114S168 108 196 128V148H4z" />
    <path className={styles.tuft} d="M28 128q-3-12-8-17M28 128q1-14 0-20M28 128q5-10 10-13" />
    <path className={styles.tuft} d="M176 126q-3-11-8-15M176 126q1-13 0-18M176 126q5-9 10-12" />
    <path
      className={styles.stone}
      d="M72 124C60 100 78 84 104 85C130 86 144 104 132 124C118 130 88 130 72 124z"
    />
    <path className={styles.rune} d="M108 96v17M108 102l6-6M108 109l6-6" />
    <path className={styles.leaf} d="M42 130C44 92 80 64 130 68C106 78 88 100 82 130z" />
    <path className={styles.vein} d="M52 128C62 100 88 80 124 70" />
    <path className={styles.leafLight} d="M16 130C18 104 36 88 60 84C50 98 44 112 44 130z" />
    <path className={styles.stem} d="M152 126V98M168 128V108" />
    <circle className={styles.flowerA} cx="152" cy="94" r="6" />
    <circle className={styles.flowerB} cx="168" cy="104" r="5" />
    <path className={styles.sparkle} d="M142 70v11M136.500 75.500h11M156 54v7M152.500 57.500h7" />
  </svg>
);

/** A phone held up to a stone that carries a small code. */
export const ScanArt = () => (
  <svg className={styles.art} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
    <path className={styles.ground} d="M4 134C50 122 110 128 196 132V148H4z" />
    <path
      className={styles.stone}
      d="M112 128C104 104 120 90 144 91C168 92 182 108 174 128C162 134 124 134 112 128z"
    />
    <rect className={styles.label} x="132" y="100" width="26" height="26" rx="3" />
    <path
      className={styles.code}
      d="M136 104h7v7h-7zM147 104h7v7h-7zM136 115h7v7h-7zM148 116h5v5h-5z"
    />
    <g transform="rotate(-9 52 78)">
      <rect className={styles.phone} x="20" y="16" width="64" height="112" rx="12" />
      <rect className={styles.screen} x="26" y="26" width="52" height="88" rx="6" />
      <path
        className={styles.screenStone}
        transform="translate(52 62)"
        d="M-14 12C-20-2-10-12 2-12S20-2 14 12C6 16-8 16-14 12z"
      />
      <path className={styles.screenRune} transform="translate(52 62)" d={STONE_RUNE} />
      <path className={styles.screenLines} d="M34 92h36M34 100h24" />
    </g>
    <path className={styles.dotted} d="M88 56C112 44 132 58 142 92" />
    <path className={styles.sparkle} d="M104 36v10M99 41h10M176 70v8M172 74h8" />
  </svg>
);

/** A painted stone set on top of a garden wall for the next person to find. */
export const LeaveArt = () => (
  <svg className={styles.art} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
    <path className={styles.trunk} d="M154 112V66" />
    <ellipse className={styles.leafLight} cx="154" cy="52" rx="30" ry="26" />
    <ellipse className={styles.leaf} cx="142" cy="60" rx="20" ry="18" />
    <path className={styles.wall} d="M12 112h176v30H12z" />
    <path
      className={styles.brick}
      d="M12 112h176M12 127h176M44 112v15M84 112v15M126 112v15M164 112v15M26 127v15M66 127v15M106 127v15M146 127v15"
    />
    <path
      className={styles.stone}
      d="M58 112C46 90 64 74 88 75C112 76 124 92 114 112C102 117 70 117 58 112z"
    />
    <path className={styles.rune} d="M90 86v16M90 92l6-6M90 98l6-6" />
    <path className={styles.dotted} d="M120 82C134 56 170 52 186 74" />
    <path className={styles.arrowHead} d="M178 64l9 10-13 3" />
    <path className={styles.sparkle} d="M34 62v10M29 67h10M66 44v7M62.500 47.500h7" />
  </svg>
);
