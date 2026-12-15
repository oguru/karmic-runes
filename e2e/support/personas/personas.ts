import { adaAdmin } from "./adaAdmin";
import { fennFinder } from "./fennFinder";
import { type Persona } from "./Persona";
import { veraVisitor } from "./veraVisitor";

export const personas: Persona[] = [veraVisitor, adaAdmin, fennFinder];

export const findPersona = (name: string): Persona => {
  const persona = personas.find((candidate) => candidate.name === name);

  if (!persona) throw new Error(`Unknown persona "${name}"`);

  return persona;
};
