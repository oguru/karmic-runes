import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { ELEMENTS } from "@/constants/stones";
import { classNames } from "@/utils/view/classNames";
import { capitalise } from "@/utils/view/text";

import styles from "./TraitBadge.module.css";

type TraitBadgeProps = {
  type: "element" | "rarity";
  value: string;
};

export const TraitBadge = ({ type, value }: TraitBadgeProps) => {
  const glyph = type === "element" ? ELEMENTS.find((element) => element === value) : undefined;

  return (
    <span className={classNames(styles.badge, styles[`${type}-${value}`])}>
      {glyph && <Glyph name={glyph} />}
      {capitalise(value)}
    </span>
  );
};
