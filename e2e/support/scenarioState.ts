import { type FindAttempt } from "./actions/finds";
import { type UploadOutcome } from "./actions/photos";
import { type AdminSession } from "./seeding/seeding";

/**
 * What one scenario's steps hand to each other: who is signed in, what the last upload and the
 * last find got and the address a visitor last went to.
 */
export type ScenarioState = {
  adminSession?: AdminSession;
  lastUpload?: UploadOutcome;
  lastFind?: FindAttempt;
  visitedAddress?: string;
};

export const getLastFind = ({ lastFind }: ScenarioState): FindAttempt => {
  if (!lastFind) throw new Error("Nothing has been submitted");

  return lastFind;
};

export const getLastFindFor = (scenario: ScenarioState, runeNumber: number): FindAttempt => {
  const find = getLastFind(scenario);

  if (find.runeNumber !== runeNumber) {
    throw new Error(`The last find was for rune ${find.runeNumber}, not rune ${runeNumber}`);
  }

  return find;
};

export const getLastUpload = ({ lastUpload }: ScenarioState): UploadOutcome => {
  if (!lastUpload) throw new Error("Nothing has been uploaded");

  return lastUpload;
};

export const getVisitedAddress = ({ visitedAddress }: ScenarioState): string => {
  if (!visitedAddress) throw new Error("No address has been visited");

  return visitedAddress;
};
