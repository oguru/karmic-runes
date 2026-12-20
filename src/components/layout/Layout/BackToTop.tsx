import { type RefObject, useSyncExternalStore } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { classNames } from "@/utils/view/classNames";
import { getScrollBehavior } from "@/utils/view/scroll";

import styles from "./BackToTop.module.css";

type BackToTopProps = {
  returnFocusTo: RefObject<HTMLElement | null>;
};

const SCREENS_SCROLLED_BEFORE_SHOWN = 1.5;

const subscribeToScrolling = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);

  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
};

const hasScrolledFarEnough = () =>
  window.scrollY > window.innerHeight * SCREENS_SCROLLED_BEFORE_SHOWN;

/**
 * A button in the corner that takes the visitor back to the top of a long page. It stays out of
 * sight (and out of the tab order) until they have scrolled a screen and a half, so a short page
 * never shows it. As it disappears once the page is back at the top, it hands focus to
 * `returnFocusTo`, which should be the top of the page, so keyboard users carry on from there.
 */
export const BackToTop = ({ returnFocusTo }: BackToTopProps) => {
  const shown = useSyncExternalStore(subscribeToScrolling, hasScrolledFarEnough);

  const goToTop = () => {
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    returnFocusTo.current?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      className={classNames(styles.button, shown && styles.shown)}
      aria-label="Back to top"
      title="Back to top"
      onClick={goToTop}
    >
      <Glyph name="arrow" />
    </button>
  );
};
