import { useId } from "react";

import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Horizon } from "@/components/atoms/Horizon/Horizon";
import { Starfield } from "@/components/atoms/Starfield/Starfield";

import styles from "./PostcardPicture.module.css";

type PostcardPictureProps = { sent: boolean };

const TRAIL_PATH = "M0 200C60 192 96 150 150 156S250 168 282 112 330 44 360 44";

/**
 * The picture side of the postcard: a night sky over rolling hills, a dotted trail winding up to a
 * pin, as if the note had walked there. The trail draws itself and the pin drops in once the
 * card is `sent`. Decorative only.
 */
export const PostcardPicture = ({ sent }: PostcardPictureProps) => {
  const revealId = useId();

  return (
    <div className={styles.picture} data-sent={sent || undefined} aria-hidden="true">
      <Starfield count={42} seed={11} />
      <span className={styles.moon} />
      <Fireflies />
      <div className={styles.hills}>
        <Horizon />
      </div>
      <svg
        className={styles.trail}
        viewBox="0 0 360 220"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <mask id={revealId}>
            <path className={styles.reveal} d={TRAIL_PATH} pathLength={1} />
          </mask>
        </defs>
        <path className={styles.dots} d={TRAIL_PATH} mask={`url(#${revealId})`} />
      </svg>
      <svg className={styles.pin} viewBox="0 0 28 36" focusable="false">
        <path d="M14 36C5 25 0 20 0 14a14 14 0 0 1 28 0c0 6-5 11-14 22z" />
        <circle cx="14" cy="14" r="5" />
      </svg>
    </div>
  );
};
