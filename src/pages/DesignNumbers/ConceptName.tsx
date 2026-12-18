import { type MockStone } from "./mockStones";
import { type ConceptContext, type NumberConcept } from "./NumberConcept";

type ConceptNameProps = {
  concept: NumberConcept;
  stone: MockStone;
  context: ConceptContext;
};

/** A rune's name as a heading, or the concept's own take on it when the number lives in the words. */
export const ConceptName = ({ concept, stone, context }: ConceptNameProps) => {
  const { Title } = concept;

  if (!Title) return stone.name;

  return <Title number={stone.number} name={stone.name} context={context} />;
};
