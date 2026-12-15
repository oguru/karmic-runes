import { decideFind, expectFindPhotoServedToPublic } from "../support/actions/moderation";
import { type Persona } from "../support/personas/Persona";
import { getLastFindFor } from "../support/scenarioState";
import { Given, Then } from "./fixtures";

Given(
  "{persona} approves {persona}'s find for rune {int}",
  async ({ page, scenario }, _admin: Persona, _finder: Persona, runeNumber: number) => {
    await decideFind(page, scenario.adminSession, getLastFindFor(scenario, runeNumber), "approve");
  }
);

Given(
  "{persona} rejects {persona}'s find for rune {int}",
  async ({ page, scenario }, _admin: Persona, _finder: Persona, runeNumber: number) => {
    await decideFind(page, scenario.adminSession, getLastFindFor(scenario, runeNumber), "reject");
  }
);

Then(
  "the photograph of {persona}'s find for rune {int} is available to the public",
  async ({ request, seeding, scenario }, _finder: Persona, runeNumber: number) => {
    await expectFindPhotoServedToPublic(
      request,
      seeding,
      getLastFindFor(scenario, runeNumber),
      true
    );
  }
);

Then(
  "the photograph of {persona}'s find for rune {int} is not available to the public",
  async ({ request, seeding, scenario }, _finder: Persona, runeNumber: number) => {
    await expectFindPhotoServedToPublic(
      request,
      seeding,
      getLastFindFor(scenario, runeNumber),
      false
    );
  }
);
