import { type ReactNode } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { classNames } from "@/utils/view/classNames";

import styles from "./Ledger.module.css";

type LedgerProps = { readOnly?: boolean; children: ReactNode };

type LedgerRowProps = {
  label: ReactNode;
  curse?: boolean;
  children?: ReactNode;
};

/**
 * A list of labelled entries. A `readOnly` ledger is for reading: its values are set in the
 * display face. Without it the values are form controls.
 */
export const Ledger = ({ readOnly = false, children }: LedgerProps) => (
  <dl className={classNames(styles.ledger, readOnly && styles.readOnly)}>{children}</dl>
);

/**
 * One entry. Without `children` it has no description, so its label stands alone, marked with a
 * star, instead of leaving an empty value beside it.
 */
export const LedgerRow = ({ label, curse = false, children }: LedgerRowProps) => {
  const bare = !children;

  return (
    <div className={classNames(styles.row, bare && styles.bare, curse && styles.curse)}>
      <dt>
        {bare && <Glyph name="star" />}
        {label}
      </dt>
      {!bare && <dd>{children}</dd>}
    </div>
  );
};
