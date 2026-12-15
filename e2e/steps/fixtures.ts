import { createBdd, test as base } from "playwright-bdd";

import { openSeeding, type Seeding } from "../support/seeding/seeding";

export const test = base.extend<{ seeding: Seeding }>({
  seeding: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const seeding = openSeeding();

      seeding.reset();
      await use(seeding);
      seeding.close();
    },
    { auto: true }
  ]
});

export const { Given, When, Then } = createBdd(test);
