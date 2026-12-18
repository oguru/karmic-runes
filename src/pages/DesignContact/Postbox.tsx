import styles from "./Postbox.module.css";

type PostboxProps = { posted: boolean };

/**
 * A little woodland postbox on a post, with a lantern hung beside it and a flag on its side. Once
 * a note is `posted` the flag stands up and the slot and lantern glow. Decorative only.
 */
export const Postbox = ({ posted }: PostboxProps) => (
  <div className={styles.postbox} data-posted={posted || undefined} aria-hidden="true">
    <span className={styles.glow} />
    <svg viewBox="0 0 180 250" focusable="false">
      <path className={styles.ground} d="M0 250V238C30 226 70 222 100 224S160 230 180 240V250z" />
      <path className={styles.tuft} d="M40 234c-2-10-6-16-12-20 8 0 14 8 16 20z" />
      <path className={styles.tuft} d="M142 236c2-9 6-14 12-17-6 8-6 12-6 17z" />
      <path className={styles.post} d="M78 130h24l3 104H75z" />
      <path className={styles.postLight} d="M82 130h5l1 104h-5z" />
      <path className={styles.bracket} d="M78 152H48v8" />
      <rect className={styles.lantern} x="39" y="160" width="18" height="22" rx="5" />
      <path className={styles.lanternCap} d="M40 160l8-9 8 9z" />
      <path className={styles.body} d="M34 134V74C34 32 146 32 146 74V134z" />
      <path className={styles.bodyShade} d="M122 38C140 44 146 58 146 74V134H122z" />
      <path className={styles.bodyLight} d="M44 78C44 54 58 44 70 42 58 52 52 64 52 80V122H44z" />
      <rect className={styles.rim} x="30" y="128" width="120" height="9" rx="3" />
      <path className={styles.moss} d="M58 42C72 28 108 28 122 42 104 36 76 36 58 42z" />
      <path className={styles.sprig} d="M90 30c-2-8 2-13 8-15-1 6-3 11-8 15z" />
      <rect className={styles.slot} x="56" y="78" width="68" height="9" rx="4.5" />
      <rect className={styles.slotLight} x="56" y="78" width="68" height="9" rx="4.5" />
      <rect className={styles.lip} x="53" y="88" width="74" height="3.5" rx="1.75" />
      <rect className={styles.panel} x="52" y="102" width="76" height="24" rx="4" />
      <path className={styles.rune} d="M90 106v16M90 111l9-5M90 117l9-5" />
      <g className={styles.flag}>
        <path className={styles.pole} d="M146 104V74" />
        <path className={styles.pennant} d="M146 74l20 7-20 7z" />
      </g>
    </svg>
  </div>
);
