import { type TitleProps } from "../NumberConcept";
import styles from "./IndexTitle.module.css";

/** The number set into the words: on a dotted leader after the name, or as a small line above it. */
export const IndexTitle = ({ number, name, context }: TitleProps) => {
  if (context === "header") {
    return (
      <>
        <span className={styles.eyebrow}>No. {number}</span>
        {name}
      </>
    );
  }

  return (
    <span className={styles.row} data-context={context}>
      <span className={styles.name}>{name}</span>
      <span className={styles.leader} aria-hidden="true" />
      <span className={styles.number}>
        <span className={styles.prefix}>No.</span>
        {number}
      </span>
    </span>
  );
};
