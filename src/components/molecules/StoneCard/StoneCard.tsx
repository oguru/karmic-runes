import { type ReactNode } from "react";
import { Link } from "react-router";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TraitBadge } from "@/components/atoms/TraitBadge/TraitBadge";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./StoneCard.module.css";

type StoneCardProps = {
  stone: PublicStoneSummary;
  href?: string;
  imageBasePath?: string;
  footer?: ReactNode;
};

/**
 * A rune in a grid. The whole card links to `href` (the rune's public page unless told otherwise);
 * anything in `footer` sits above that link so it can have controls of its own.
 */
export const StoneCard = ({
  stone,
  href = `/${stone.id}`,
  imageBasePath,
  footer
}: StoneCardProps) => {
  const [portrait] = stone.portraits;

  return (
    <article className={styles.card}>
      {portrait && (
        <StonePhoto
          image={portrait}
          sizes="(min-width: 48rem) 16rem, 70vw"
          shape="niche"
          rarity={stone.rarity}
          basePath={imageBasePath}
        />
      )}
      <h3 className={styles.title}>
        <Link className={styles.link} to={href}>
          {getStoneTitle(stone)}
        </Link>
      </h3>
      {stone.tagline && <p className={styles.tagline}>{stone.tagline}</p>}
      <p className={styles.badges}>
        {stone.element && <TraitBadge type="element" value={stone.element} />}
        {stone.rarity && <TraitBadge type="rarity" value={stone.rarity} />}
      </p>
      <Whereabouts text={stone.whereabouts} compact />
      {footer && <div className={styles.footer}>{footer}</div>}
    </article>
  );
};
