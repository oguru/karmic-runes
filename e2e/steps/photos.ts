import {
  expectHasPortrait,
  expectNoPortrait,
  expectPortraitSizesAreWebp,
  expectPortraitSizesCarryNoMetadata,
  expectUploadAccepted,
  expectUploadRefusedAsNotAdmin,
  expectUploadRefusedAsNotAPhotograph,
  uploadPortrait
} from "../support/actions/photos";
import { type Persona } from "../support/personas/Persona";
import { getLastUpload } from "../support/scenarioState";
import { type UploadFile } from "../support/uploadFiles";
import { type UploadSender } from "../support/uploadSenders";
import { Then, When } from "./fixtures";

When(
  "{persona} uploads {uploadFile} as the portrait of rune {int}",
  async ({ request, scenario }, _persona: Persona, file: UploadFile, runeNumber: number) => {
    scenario.lastUpload = await uploadPortrait(request, scenario.adminSession, runeNumber, file);
  }
);

When(
  "{uploadSender} uploads {uploadFile} as the portrait of rune {int} using {persona}'s session",
  async (
    { request, scenario },
    sender: UploadSender,
    file: UploadFile,
    runeNumber: number,
    _persona: Persona
  ) => {
    scenario.lastUpload = await uploadPortrait(
      request,
      scenario.adminSession,
      runeNumber,
      file,
      sender
    );
  }
);

Then(
  "every size of the portrait of rune {int} is a WebP image",
  async ({ request }, runeNumber: number) => {
    await expectPortraitSizesAreWebp(request, runeNumber);
  }
);

Then(
  "no size of the portrait of rune {int} carries embedded metadata",
  async ({ request }, runeNumber: number) => {
    await expectPortraitSizesCarryNoMetadata(request, runeNumber);
  }
);

Then("the upload is accepted", ({ scenario }) => {
  expectUploadAccepted(getLastUpload(scenario));
});

Then("the upload is refused as not a photograph", ({ scenario }) => {
  expectUploadRefusedAsNotAPhotograph(getLastUpload(scenario));
});

Then("the upload is refused as not signed in as the admin", ({ scenario }) => {
  expectUploadRefusedAsNotAdmin(getLastUpload(scenario));
});

Then("rune {int} has a portrait", async ({ request }, runeNumber: number) => {
  await expectHasPortrait(request, runeNumber);
});

Then("rune {int} has no portrait", async ({ request }, runeNumber: number) => {
  await expectNoPortrait(request, runeNumber);
});
