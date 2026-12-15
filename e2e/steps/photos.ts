import {
  expectNoPortrait,
  expectPortraitSizesAreWebp,
  expectPortraitSizesCarryNoMetadata,
  expectUploadRefusedAsNotAPhotograph,
  uploadPortrait
} from "../support/actions/photos";
import { type Persona } from "../support/personas/Persona";
import { getAdminSession, getLastUpload } from "../support/scenarioState";
import { type UploadFile } from "../support/uploadFiles";
import { Then, When } from "./fixtures";

When(
  "{persona} uploads {uploadFile} as the portrait of rune {int}",
  async ({ request, scenario }, _persona: Persona, file: UploadFile, runeNumber: number) => {
    scenario.lastUpload = await uploadPortrait(
      request,
      getAdminSession(scenario),
      runeNumber,
      file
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

Then("the upload is refused as not a photograph", ({ scenario }) => {
  expectUploadRefusedAsNotAPhotograph(getLastUpload(scenario));
});

Then("rune {int} has no portrait", async ({ request }, runeNumber: number) => {
  await expectNoPortrait(request, runeNumber);
});
