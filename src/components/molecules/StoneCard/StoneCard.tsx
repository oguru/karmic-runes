import { Link } from "react-router";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TraitBadge } from "@/components/atoms/TraitBadge/TraitBadge";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./StoneCard.module.css";

type StoneCardProps = {
  stone: PublicStoneSummary;
};

export const StoneCard = ({ stone }: StoneCardProps) => {
  const [portrait] = stone.portraits;

  return (
    <article className={styles.card}>
      {portrait && (
        <StonePhoto
          image={portrait}
          sizes="(min-width: 48rem) 16rem, 70vw"
          shape="niche"
          rarity={stone.rarity}
        />
      )}
      <h3 className={styles.title}>
        <Link className={styles.link} to={`/${stone.id}`}>
          {getStoneTitle(stone)}
        </Link>
      </h3>
      {stone.tagline && <p className={styles.tagline}>{stone.tagline}</p>}
      <p className={styles.badges}>
        {stone.element && <TraitBadge type="element" value={stone.element} />}
        {stone.rarity && <TraitBadge type="rarity" value={stone.rarity} />}
      </p>
      <Whereabouts text={stone.whereabouts} compact />
    </article>
  );
};
