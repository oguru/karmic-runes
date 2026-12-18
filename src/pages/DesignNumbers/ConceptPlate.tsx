import { type CSSProperties } from "react";

import { Fireflies } from "@/components/atoms/Fireflies/Fireflies";
import { StoneGrid } from "@/components/molecules/StoneGrid/StoneGrid";
import header from "@/components/organisms/StoneHeaderPanel/StoneHeaderPanel.module.css";
import wayStones from "@/pages/Home/WayStones.module.css";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { getRunePersonality } from "@/utils/view/runePersonality";

import { ConceptCard } from "./ConceptCard";
import { ConceptName } from "./ConceptName";
import { ConceptPhoto } from "./ConceptPhoto";
import styles from "./ConceptPlate.module.css";
import { MOCK_STONES } from "./mockStones";
import { type NumberConcept } from "./NumberConcept";

type ConceptPlateProps = {
  concept: NumberConcept;
  index: string;
};

type StageProps = { concept: NumberConcept };

type DuskStoneStyle = CSSProperties & { "--hero-size": number; "--tilt": string };

const [, HEADER_STONE] = MOCK_STONES;

const NightStage = ({ concept }: StageProps) => (
  <figure className={styles.night}>
    <Fireflies />
    <div className={header.inner}>
      <div className={header.titles}>
        <h3 className={styles.nightTitle}>
          <ConceptName concept={concept} stone={HEADER_STONE} context="header" />
        </h3>
        <p className={header.tagline}>{HEADER_STONE.tagline}</p>
      </div>
      <div className={header.plate}>
        <ConceptPhoto concept={concept} stone={HEADER_STONE} context="header" />
      </div>
    </div>
    <figcaption className={styles.stageCaption}>On a rune&rsquo;s page</figcaption>
  </figure>
);

const DuskStage = ({ concept }: StageProps) => {
  const { HeroTag } = concept;

  return (
    <figure className={styles.dusk}>
      <ul className={styles.duskStones}>
        {MOCK_STONES.map((stone) => {
          const { tilt } = getRunePersonality(stone.number, stone.pebble);
          const style: DuskStoneStyle = {
            "--hero-size": stone.heroSize,
            "--tilt": `${tilt * 2}deg`
          };

          return (
            <li key={stone.number} className={styles.duskStone} style={style}>
              <div className={wayStones.link}>
                <ConceptPhoto concept={concept} stone={stone} context="hero" />
                {HeroTag ? (
                  <HeroTag number={stone.number} name={stone.name} />
                ) : (
                  <span className={wayStones.label}>
                    <span className={wayStones.name}>
                      <ConceptName concept={concept} stone={stone} context="hero" />
                    </span>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <figcaption className={styles.stageCaption}>On the home trail</figcaption>
    </figure>
  );
};

/**
 * One concept in the three places a rune's number appears: the grid of runes, a rune's own page
 * and the stones along the home hero's trail, each built from the site's own styles at its real size.
 */
export const ConceptPlate = ({ concept, index }: ConceptPlateProps) => (
  <section id={concept.id} className={styles.plate} aria-labelledby={`${concept.id}-title`}>
    <header className={styles.header}>
      <div className={styles.intro}>
        <p className={styles.index}>{index}</p>
        <h2 id={`${concept.id}-title`} className={styles.name}>
          {concept.name}
        </h2>
        {concept.pick && <p className={styles.pick}>One of my three strongest</p>}
        <p className={classNames(typography.hand, styles.summary)}>{concept.summary}</p>
      </div>
      <div className={styles.notes}>
        <p>{concept.rationale}</p>
        <p>
          <strong>Watch for: </strong>
          {concept.watchFor}
        </p>
      </div>
    </header>
    <p className={styles.stageCaption}>In the grid of runes</p>
    <StoneGrid staggered>
      {MOCK_STONES.map((stone) => (
        <li key={stone.number}>
          <ConceptCard concept={concept} stone={stone} />
        </li>
      ))}
    </StoneGrid>
    <div className={styles.stages}>
      <NightStage concept={concept} />
      <DuskStage concept={concept} />
    </div>
  </section>
);
