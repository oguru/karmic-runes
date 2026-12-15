import { type DataTable } from "playwright-bdd";

import {
  expectJourneyChapters,
  expectJourneyExcludes,
  expectNotDisclosed,
  expectRuneNotFound,
  expectRunePageShows,
  expectRuneTraits,
  goToRune
} from "../support/actions/runes";
import { type Persona } from "../support/personas/Persona";
import { getVisitedAddress } from "../support/scenarioState";
import { type ChapterFields, type RuneState } from "../support/seeding/seeding";
import { toEventType } from "../support/toEventType";
import { Given, Then, When } from "./fixtures";

const chaptersFrom = (table: DataTable): ChapterFields[] =>
  table
    .hashes()
    .map(({ type, place, comment = "" }) => ({ type: toEventType(type), place, comment }));

const traitsFrom = (table: DataTable) =>
  table.hashes().map(({ label, value }) => ({ label, value }));

Given(
  "rune {int} is {runeState} with:",
  ({ seeding }, runeNumber: number, state: RuneState, table: DataTable) => {
    const [fields] = table.hashes();

    seeding.addRune(runeNumber, state, fields);
  }
);

Given("rune {int} has the traits:", ({ seeding }, runeNumber: number, table: DataTable) => {
  seeding.setTraits(runeNumber, traitsFrom(table));
});

Given(
  "rune {int} has these approved chapters:",
  ({ seeding }, runeNumber: number, table: DataTable) => {
    seeding.addApprovedChapters(runeNumber, chaptersFrom(table));
  }
);

Given("rune {int} has never been issued", ({ seeding }, runeNumber: number) => {
  seeding.expectNoRune(runeNumber);
});

When(
  "{persona} goes to rune {int}",
  async ({ page, scenario }, _persona: Persona, runeNumber: number) => {
    scenario.visitedAddress = await goToRune(page, runeNumber);
  }
);

Then("the rune page shows:", async ({ page }, table: DataTable) => {
  const [{ name, tagline, lore }] = table.hashes();

  await expectRunePageShows(page, { name, tagline, lore });
});

Then("the rune's traits include:", async ({ page }, table: DataTable) => {
  await expectRuneTraits(page, traitsFrom(table));
});

Then("the journey includes these chapters:", async ({ page }, table: DataTable) => {
  await expectJourneyChapters(page, chaptersFrom(table));
});

Then("the journey does not include these chapters:", async ({ page }, table: DataTable) => {
  await expectJourneyExcludes(page, chaptersFrom(table));
});

Then("the rune cannot be found", async ({ page }) => {
  await expectRuneNotFound(page);
});

Then("{string} is not disclosed", async ({ page, scenario }, text: string) => {
  await expectNotDisclosed(page, text, getVisitedAddress(scenario));
});
