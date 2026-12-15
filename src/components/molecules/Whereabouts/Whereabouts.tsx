import { classNames } from "@/utils/view/classNames";

import styles from "./Whereabouts.module.css";

type WhereaboutsProps = {
  text: string;
  compact?: boolean;
};

export const Whereabouts = ({ text, compact = false }: WhereaboutsProps) => (
  <p className={classNames(styles.whereabouts, compact ? styles.compact : styles.banner)}>{text}</p>
);
