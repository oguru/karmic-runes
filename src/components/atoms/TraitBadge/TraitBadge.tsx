import { classNames } from "@/utils/view/classNames";
import { capitalise } from "@/utils/view/text";

import styles from "./TraitBadge.module.css";

type TraitBadgeProps = {
  type: "element" | "rarity";
  value: string;
};

export const TraitBadge = ({ type, value }: TraitBadgeProps) => (
  <span className={classNames(styles.badge, styles[`${type}-${value}`])}>{capitalise(value)}</span>
);
