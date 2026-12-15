import { type Persona } from "../support/personas/Persona";
import { Given } from "./fixtures";

Given("{persona} is signed in", async ({ seeding, scenario }, _persona: Persona) => {
  scenario.adminSession = await seeding.signInAdmin();
});
