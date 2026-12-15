import { type DataTable } from "playwright-bdd";

import {
  expectFindAccepted,
  expectFindRefusedAsLimitReached,
  expectFindRefusedAsNotTakingFinds,
  expectFindRefusedAsNotVerified,
  expectFindRefusedAsPaused,
  expectPendingFinds,
  expectToldWhenToTryAgain,
  submitFind
} from "../support/actions/finds";
import { type Persona } from "../support/personas/Persona";
import { getLastFind } from "../support/scenarioState";
import { type LimitedParty, type LimitPeriod } from "../support/seeding/seeding";
import { Given, Then, When } from "./fixtures";

Given("submissions are switched off", ({ seeding }) => {
  seeding.switchSubmissionsOff();
});

Given("rune {int} is retired", ({ seeding }, runeNumber: number) => {
  seeding.retireRune(runeNumber);
});

Given(
  "{limitedParty} is limited to {int} find(s) per {limitPeriod}",
  ({ seeding }, party: LimitedParty, count: number, period: LimitPeriod) => {
    seeding.setFindLimit(party, period, count);
  }
);

When(
  "{persona} submits a find for rune {int}",
  async ({ request, scenario }, _persona: Persona, runeNumber: number) => {
    scenario.lastFind = await submitFind(request, runeNumber);
  }
);

When(
  "{persona} submits a find for rune {int} with:",
  async ({ request, scenario }, _persona: Persona, runeNumber: number, table: DataTable) => {
    const [{ place }] = table.hashes();

    scenario.lastFind = await submitFind(request, runeNumber, { place });
  }
);

When(
  "{persona} submits a find for rune {int} without a verification",
  async ({ request, scenario }, _persona: Persona, runeNumber: number) => {
    scenario.lastFind = await submitFind(request, runeNumber, { verification: null });
  }
);

When(
  "{persona} submits a find for rune {int} with the verification of the previous find",
  async ({ request, scenario }, _persona: Persona, runeNumber: number) => {
    scenario.lastFind = await submitFind(request, runeNumber, {
      verification: getLastFind(scenario).verification
    });
  }
);

Then("the find is accepted", ({ scenario }) => {
  expectFindAccepted(getLastFind(scenario));
});

Then("the find is refused as submissions are paused", ({ scenario }) => {
  expectFindRefusedAsPaused(getLastFind(scenario));
});

Then("the find is refused as the rune takes no finds", ({ scenario }) => {
  expectFindRefusedAsNotTakingFinds(getLastFind(scenario));
});

Then("the find is refused as a limit has been reached", ({ scenario }) => {
  expectFindRefusedAsLimitReached(getLastFind(scenario));
});

Then("the find is refused as not verified", ({ scenario }) => {
  expectFindRefusedAsNotVerified(getLastFind(scenario));
});

Then("{persona} is told when to try again", ({ scenario }, _persona: Persona) => {
  expectToldWhenToTryAgain(getLastFind(scenario));
});

Then("rune {int} has {int} pending find(s)", ({ seeding }, runeNumber: number, count: number) => {
  expectPendingFinds(seeding, runeNumber, count);
});

Then("rune {int} has no pending finds", ({ seeding }, runeNumber: number) => {
  expectPendingFinds(seeding, runeNumber, 0);
});
