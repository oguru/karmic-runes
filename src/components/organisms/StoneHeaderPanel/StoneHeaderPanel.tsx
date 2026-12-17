import { type ReactNode } from "react";

import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Seal } from "@/components/atoms/Seal/Seal";
import edges from "@/styles/edges.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./StoneHeaderPanel.module.css";

type StoneHeaderPanelProps = {
  number: number | null;
  heading: ReactNode;
  tagline?: ReactNode;
  portrait?: ReactNode;
  floating?: boolean;
  children?: ReactNode;
};

/**
 * The night scene that opens a rune's page: its portrait glowing like a lantern with the number
 * seal stamped on its corner (a rune that was never published has no number yet), then heading,
 * tagline and any extra lines. The portrait floats gently when `floating` is set.
 */
export const StoneHeaderPanel = ({
  number,
  heading,
  tagline,
  portrait,
  floating = false,
  children
}: StoneHeaderPanelProps) => (
  <header className={classNames(styles.header, edges.hillsBelow, floating && styles.floating)}>
    <Fireflies />
    <div className={styles.inner}>
      {portrait && (
        <div className={styles.plate}>
          <div className={styles.portrait}>{portrait}</div>
          <div className={styles.seal}>
            <Seal number={number} />
          </div>
        </div>
      )}
      <div className={styles.titles}>
        {!portrait && <Seal number={number} />}
        {heading}
        {tagline && <div className={styles.tagline}>{tagline}</div>}
        {children}
      </div>
    </div>
  </header>
);
