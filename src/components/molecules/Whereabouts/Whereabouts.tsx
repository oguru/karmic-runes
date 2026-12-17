import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { classNames } from "@/utils/view/classNames";

import styles from "./Whereabouts.module.css";

type WhereaboutsProps = {
  text: string;
  compact?: boolean;
};

/** Where a rune was last seen: a pinned note on a rune's page, or a small line on its card. */
export const Whereabouts = ({ text, compact = false }: WhereaboutsProps) => (
  <p className={classNames(styles.whereabouts, compact ? styles.compact : styles.banner)}>
    <Glyph name="pin" />
    <span>{text}</span>
  </p>
);
