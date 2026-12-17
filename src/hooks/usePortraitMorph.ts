import { type MouseEvent, useState } from "react";
import { useViewTransitionState } from "react-router";

const isPlainLeftClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * Lets a rune's portrait fly to its own page: `morph` is true on the link that was pressed while
 * the page transition runs, so two portraits of one rune never share a transition name.
 */
export const usePortraitMorph = (href: string) => {
  const [pressed, setPressed] = useState(false);
  const isTransitioning = useViewTransitionState(href);

  return {
    morph: pressed && isTransitioning,
    onClick: (event: MouseEvent) => setPressed(isPlainLeftClick(event))
  };
};
