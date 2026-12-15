import { defineParameterType } from "playwright-bdd";

import { findPersona, personas } from "../support/personas/personas";
import { type RuneState } from "../support/seeding/seeding";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

defineParameterType({
  name: "persona",
  regexp: new RegExp(personas.map(({ name }) => escapeRegExp(name)).join("|")),
  transformer: findPersona
});

defineParameterType({
  name: "runeState",
  regexp: /published|a draft/,
  transformer: (text): RuneState => (text === "published" ? "published" : "draft")
});
