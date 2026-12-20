import { type MouseEvent } from "react";

import { isPlainLeftClick } from "./isPlainLeftClick";

/** How the page should scroll when the code moves it: smoothly, unless the visitor wants less motion. */
export const getScrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/**
 * A click handler for a link to a section of the page being viewed: it scrolls to the section
 * instead of jumping there. A link to a section that is not on this page, or a click that opens a
 * new tab, is left to the router.
 */
export const scrollToSectionOnClick = (sectionId: string) => (event: MouseEvent) => {
  const section = document.getElementById(sectionId);

  if (!section || !isPlainLeftClick(event)) return;

  event.preventDefault();
  section.scrollIntoView({ behavior: getScrollBehavior() });
};
