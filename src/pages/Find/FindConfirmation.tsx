import { useLayoutEffect, useRef } from "react";

import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { type PublicStone } from "@/models/stones/PublicStone";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./FindConfirmation.module.css";

type FindConfirmationProps = { stone: PublicStone; watching: boolean };

const TRAIL_PATH = "M104 92C150 30 210 120 268 58";
const TRAIL_MASK_ID = "find-trail-mask";

/**
 * Thanks the finder with a short drawing: a dotted trail unrolls from the rune to a pin that drops
 * onto the map of its journey. It settles into a still picture for anyone who prefers less motion.
 * It replaces a long form, so it returns the page to the top before the first paint, where the
 * drawing starts, and moves focus to the heading because the button that had focus has gone.
 */
export const FindConfirmation = ({ stone, watching }: FindConfirmationProps) => {
  const [portrait] = stone.portraits;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className={styles.page}>
      <div className={styles.art} aria-hidden="true">
        <svg className={styles.trail} viewBox="0 0 320 120" focusable="false">
          <mask id={TRAIL_MASK_ID} maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="120">
            <path className={styles.reveal} d={TRAIL_PATH} pathLength={1} />
          </mask>
          <path className={styles.dots} d={TRAIL_PATH} mask={`url(#${TRAIL_MASK_ID})`} />
        </svg>
        <div className={styles.stone}>
          {portrait ? (
            <StonePhoto
              image={portrait}
              sizes="6rem"
              pebble={getRunePersonality(stone.id, stone.pebble).pebble}
              square
            />
          ) : (
            <Glyph name="stone" />
          )}
        </div>
        <div className={styles.pin}>
          <Glyph name="pin" />
        </div>
      </div>
      <h1 ref={headingRef} className={styles.heading} tabIndex={-1}>
        Thank you
      </h1>
      <p>The curator checks every find; yours will appear soon.</p>
      <p>
        Please leave runes only where it is safe and allowed, and never in protected sites. Your
        photograph and words become public once they are approved.
      </p>
      {watching && (
        <p>
          Once yours is approved, we&rsquo;ll email you whenever someone else finds this rune. Each
          email has a link to stop them.
        </p>
      )}
      <p>
        <ButtonLink tone="quiet" to={`/${stone.id}`}>
          Back to {getStoneTitle(stone)}
        </ButtonLink>
      </p>
    </section>
  );
};
