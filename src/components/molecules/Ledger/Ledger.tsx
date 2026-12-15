import { type ReactNode } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./Ledger.module.css";

type LedgerProps = { children: ReactNode };

type LedgerRowProps = {
  label: ReactNode;
  curse?: boolean;
  children: ReactNode;
};

export const Ledger = ({ children }: LedgerProps) => <dl className={styles.ledger}>{children}</dl>;

export const LedgerRow = ({ label, curse = false, children }: LedgerRowProps) => (
  <div className={classNames(styles.row, curse && styles.curse)}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);
