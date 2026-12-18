import { type ReactNode } from "react";

import styles from "./Envelope.module.css";

type EnvelopeProps = { stamp?: ReactNode; postmark?: ReactNode };

/**
 * The front of an airmail envelope with scribbled address lines. A `stamp` and `postmark` sit
 * in the top corner when given. Decorative only; it fills the width it is given, and everything
 * inside it is sized to that width.
 */
export const Envelope = ({ stamp, postmark }: EnvelopeProps) => (
  <div className={styles.envelope} aria-hidden="true">
    <div className={styles.face}>
      <div className={styles.address}>
        <span />
        <span />
        <span />
      </div>
    </div>
    {stamp && <div className={styles.stamp}>{stamp}</div>}
    {postmark && <div className={styles.postmark}>{postmark}</div>}
  </div>
);
