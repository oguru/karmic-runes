import { type ReactNode } from "react";
import { Link } from "react-router";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { usePortraitMorph } from "@/hooks/usePortraitMorph";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { formatRuneNumber, getStoneTitle } from "@/utils/view/stones";

import styles from "./StoneCard.module.css";

type StoneCardProps = {
  stone: PublicStoneSummary;
  runeNumber?: number | null;
  title?: string;
  href?: string;
  imageBasePath?: string;
  footer?: ReactNode;
};

/**
 * A rune in a grid, set down like a specimen with its number written beside it. The whole card
 * links to `href` (the rune's public page unless told otherwise); anything in `footer` sits above
 * that link so it can have controls of its own. The title is the rune's name or number unless
 * `title` says otherwise. `runeNumber` is the public number, which a rune that was never published
 * does not have.
 */
export const StoneCard = ({
  stone,
  runeNumber = stone.id,
  title = getStoneTitle(stone),
  href = `/${stone.id}`,
  imageBasePath,
  footer
}: StoneCardProps) => {
  const { morph, onClick } = usePortraitMorph(href);
  const { pebble, tilt } = getRunePersonality(runeNumber ?? stone.id, stone.pebble);
  const [portrait] = stone.portraits;

  return (
    <article className={styles.card} data-tilt={tilt}>
      <div className={styles.photo}>
        {portrait && (
          <StonePhoto
            image={portrait}
            sizes="(min-width: 48rem) 20rem, 80vw"
            basePath={imageBasePath}
            pebble={pebble}
            morph={morph}
          />
        )}
        {runeNumber !== null && (
          <span className={classNames(typography.hand, styles.number)}>
            {formatRuneNumber(runeNumber)}
          </span>
        )}
      </div>
      <h3 className={styles.title}>
        <Link className={styles.link} to={href} viewTransition onClick={onClick}>
          {title}
        </Link>
      </h3>
      {stone.tagline && (
        <p className={classNames(typography.hand, styles.tagline)}>{stone.tagline}</p>
      )}
      <Whereabouts text={stone.whereabouts} compact />
      {footer && <div className={styles.footer}>{footer}</div>}
    </article>
  );
};
