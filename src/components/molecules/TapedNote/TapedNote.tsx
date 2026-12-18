import { type ReactNode } from "react";

import tape from "@/styles/tape.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./TapedNote.module.css";

type TapedNoteProps = { children: ReactNode };

/** A card of paper with a dashed edge, held to the page by a strip of tape. */
export const TapedNote = ({ children }: TapedNoteProps) => (
  <div className={classNames(styles.note, tape.taped)}>{children}</div>
);
