import { Link } from "react-router";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { usePortraitMorph } from "@/hooks/usePortraitMorph";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { formatRuneNumber, getStoneTitle } from "@/utils/view/stones";

import styles from "./WayStones.module.css";

type WayStoneProps = { stone: PublicStoneSummary };

type WayStonesProps = { stones: PublicStoneSummary[] };

const WayStone = ({ stone }: WayStoneProps) => {
  const href = `/${stone.id}`;
  const { morph, onClick } = usePortraitMorph(href);
  const { pebble, tilt } = getRunePersonality(stone.id, stone.pebble);
  const [portrait] = stone.portraits;

  return (
    <li className={styles.wayStone} data-tilt={tilt}>
      <Link className={styles.link} to={href} viewTransition onClick={onClick}>
        {portrait ? (
          <StonePhoto
            image={portrait}
            sizes="(min-width: 48rem) 14rem, 9rem"
            pebble={pebble}
            morph={morph}
            square
          />
        ) : (
          <span className={styles.bareStone}>
            <Glyph name="stone" />
          </span>
        )}
        <span className={styles.label}>
          <span className={classNames(typography.hand, styles.number)}>
            {formatRuneNumber(stone.id)}
          </span>
          <span className={styles.name}>{getStoneTitle(stone)}</span>
        </span>
      </Link>
    </li>
  );
};

/** The first few runes, resting where the hero's trail winds towards the horizon. */
export const WayStones = ({ stones }: WayStonesProps) => (
  <ul className={styles.wayStones}>
    {stones.map((stone) => (
      <WayStone key={stone.id} stone={stone} />
    ))}
  </ul>
);
