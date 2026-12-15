import { type UploadOutcome } from "./actions/photos";
import { type AdminSession } from "./seeding/seeding";

/**
 * What one scenario's steps hand to each other: who is signed in, what the last upload got and
 * the address a visitor last went to.
 */
export type ScenarioState = {
  adminSession?: AdminSession;
  lastUpload?: UploadOutcome;
  visitedAddress?: string;
};

export const getLastUpload = ({ lastUpload }: ScenarioState): UploadOutcome => {
  if (!lastUpload) throw new Error("Nothing has been uploaded");

  return lastUpload;
};

export const getVisitedAddress = ({ visitedAddress }: ScenarioState): string => {
  if (!visitedAddress) throw new Error("No address has been visited");

  return visitedAddress;
};
