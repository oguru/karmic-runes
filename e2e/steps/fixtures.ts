import { createBdd, test as base } from "playwright-bdd";

import { type ScenarioState } from "../support/scenarioState";
import { openSeeding, type Seeding } from "../support/seeding/seeding";

export const test = base.extend<{ seeding: Seeding; scenario: ScenarioState }>({
  seeding: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const seeding = openSeeding();

      seeding.reset();
      await use(seeding);
      seeding.close();
    },
    { auto: true }
  ],
  scenario: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      await use({});
    },
    { scope: "test" }
  ]
});

export const { Given, When, Then } = createBdd(test);
