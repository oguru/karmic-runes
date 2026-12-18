import { type ReactNode } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./Ledger.module.css";

type LedgerProps = { readOnly?: boolean; children: ReactNode };

type LedgerRowProps = {
  label: ReactNode;
  curse?: boolean;
  children: ReactNode;
};

/**
 * A list of labelled entries. A `readOnly` ledger is for reading: its values are set in the
 * display face. Without it the values are form controls.
 */
export const Ledger = ({ readOnly = false, children }: LedgerProps) => (
  <dl className={classNames(styles.ledger, readOnly && styles.readOnly)}>{children}</dl>
);

/** One entry: a label with its value beside it. */
export const LedgerRow = ({ label, curse = false, children }: LedgerRowProps) => (
  <div className={classNames(styles.row, curse && styles.curse)}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);
