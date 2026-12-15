import { expectSignInOffered, goToAdminArea } from "../support/actions/admin";
import { E2E_OTHER_SUB } from "../support/e2eEnvironment";
import { type Persona } from "../support/personas/Persona";
import { Given, Then, When } from "./fixtures";

Given("{persona} is signed in", async ({ seeding, scenario }, _persona: Persona) => {
  scenario.adminSession = await seeding.signInAdmin();
});

Given("{persona} is not signed in", ({ scenario }, _persona: Persona) => {
  delete scenario.adminSession;
});

Given(
  "{persona} has a session that has expired",
  async ({ seeding, scenario }, _persona: Persona) => {
    scenario.adminSession = await seeding.signInAdmin({ expired: true });
  }
);

Given(
  "{persona} has a session that has been altered",
  async ({ seeding, scenario }, _persona: Persona) => {
    scenario.adminSession = await seeding.signInAdmin({ altered: true });
  }
);

Given(
  "{persona} is signed in with a Google account that is not the admin's account",
  async ({ seeding, scenario }, _persona: Persona) => {
    scenario.adminSession = await seeding.signInAdmin({ sub: E2E_OTHER_SUB });
  }
);

When("{persona} goes to the admin area", async ({ page, scenario }, _persona: Persona) => {
  scenario.visitedAddress = await goToAdminArea(page);
});

Then("{persona} is asked to sign in", async ({ page }, _persona: Persona) => {
  await expectSignInOffered(page);
});
