import card from "@/components/molecules/StoneCard/StoneCard.module.css";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { getRunePersonality } from "@/utils/view/runePersonality";

import { ConceptName } from "./ConceptName";
import { ConceptPhoto } from "./ConceptPhoto";
import { type MockStone } from "./mockStones";
import { type NumberConcept } from "./NumberConcept";

type ConceptCardProps = {
  concept: NumberConcept;
  stone: MockStone;
};

/** A rune's card in the grid, built from the live card's own styles so only the number label differs. */
export const ConceptCard = ({ concept, stone }: ConceptCardProps) => {
  const { tilt } = getRunePersonality(stone.number, stone.pebble);

  return (
    <article className={card.card} data-tilt={tilt}>
      <ConceptPhoto
        className={card.photo}
        style={{ marginBlockEnd: concept.gridSpace }}
        concept={concept}
        stone={stone}
        context="grid"
      />
      <h3 className={card.title}>
        <span className={card.link}>
          <ConceptName concept={concept} stone={stone} context="grid" />
        </span>
      </h3>
      <p className={classNames(typography.hand, card.tagline)}>{stone.tagline}</p>
      <Whereabouts text={stone.whereabouts} compact />
    </article>
  );
};
