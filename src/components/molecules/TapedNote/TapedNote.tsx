import { type ReactNode } from "react";

import styles from "./TapedNote.module.css";

type TapedNoteProps = { children: ReactNode };

/** A card of paper with a dashed edge, held to the page by a strip of tape. */
export const TapedNote = ({ children }: TapedNoteProps) => (
  <div className={styles.note}>{children}</div>
);
