import { Link } from "react-router";

import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { Starfield } from "@/components/atoms/Starfield/Starfield";
import { HOW_IT_WORKS_SECTION_ID, RUNES_SECTION_ID } from "@/constants/site";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import edges from "@/styles/edges.module.css";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { scrollToSectionOnClick } from "@/utils/view/scroll";

import { HeroScene } from "./HeroScene";
import { HeroSign } from "./HeroSign";
import styles from "./HomeHero.module.css";
import { WayStones } from "./WayStones";

const HERO_STAR_COUNT = 140;
const HERO_STAR_SEED = 11;

type HomeHeroProps = { wayStones: PublicStoneSummary[] };

export const HomeHero = ({ wayStones }: HomeHeroProps) => {
  const hasRunes = wayStones.length > 0;

  return (
    <section className={styles.hero} aria-labelledby="home-heading">
      <div className={classNames(styles.backdrop, edges.hillsBelow)} aria-hidden="true">
        <div className={styles.sky}>
          <Starfield count={HERO_STAR_COUNT} seed={HERO_STAR_SEED} />
        </div>
        <div className={classNames(styles.stage, styles.art)}>
          <div className={styles.glow} />
          <HeroScene />
        </div>
        <Fireflies />
      </div>
      <div className={styles.content}>
        <p className={classNames(typography.hand, styles.note)}>
          Somewhere, a little stone is waiting for you.
        </p>
        <h1 id="home-heading" className={styles.heading}>
          Little painted stones, wandering the world
        </h1>
        <p className={styles.lead}>
          Each rune is hand-painted, hidden somewhere and left for you to find.
        </p>
        <p className={styles.actions}>
          {hasRunes && (
            <ButtonLink
              tone="glow"
              to={`#${RUNES_SECTION_ID}`}
              onClick={scrollToSectionOnClick(RUNES_SECTION_ID)}
            >
              Meet the runes
            </ButtonLink>
          )}
          <Link
            className={classNames(typography.hand, styles.secondaryLink)}
            to={`#${HOW_IT_WORKS_SECTION_ID}`}
            onClick={scrollToSectionOnClick(HOW_IT_WORKS_SECTION_ID)}
          >
            How it works
          </Link>
        </p>
      </div>
      <div className={classNames(styles.stage, styles.runesLayer)}>
        {hasRunes ? <WayStones stones={wayStones} /> : <HeroSign />}
      </div>
    </section>
  );
};
