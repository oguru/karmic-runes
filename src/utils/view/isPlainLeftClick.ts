import { type MouseEvent } from "react";

/** A click of the main button with no modifier key, so not one that opens a new tab or window. */
export const isPlainLeftClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
