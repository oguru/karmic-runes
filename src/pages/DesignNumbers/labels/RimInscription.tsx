import { useId } from "react";

import { type LabelProps } from "../NumberConcept";
import { getRimGeometry } from "./rimGeometry";
import styles from "./RimInscription.module.css";

/** The number written along the pebble's own edge, like the lettering around a coin or a map's cartouche. */
export const RimInscription = ({ number, pebble, context }: LabelProps) => {
  const pathId = useId();
  const label = `No. ${number}`;
  const { font, length, text, before, after } = getRimGeometry(pebble, context, label.length);

  return (
    <svg className={styles.rim} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={before} className={styles.rule} style={{ strokeWidth: font * 0.07 }} />
      <path d={after} className={styles.rule} style={{ strokeWidth: font * 0.07 }} />
      <path id={pathId} d={text} className={styles.baseline} />
      <text className={styles.text} style={{ fontSize: font }}>
        <textPath
          href={`#${pathId}`}
          startOffset="50%"
          textAnchor="middle"
          textLength={length}
          lengthAdjust="spacing"
        >
          {label}
        </textPath>
      </text>
    </svg>
  );
};
