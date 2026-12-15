import { type UploadOutcome } from "./actions/photos";
import { type AdminSession } from "./seeding/seeding";

/**
 * What one scenario's steps hand to each other: who is signed in and what the last upload got.
 */
export type ScenarioState = { adminSession?: AdminSession; lastUpload?: UploadOutcome };

export const getAdminSession = ({ adminSession }: ScenarioState): AdminSession => {
  if (!adminSession) throw new Error("No admin is signed in");

  return adminSession;
};

export const getLastUpload = ({ lastUpload }: ScenarioState): UploadOutcome => {
  if (!lastUpload) throw new Error("Nothing has been uploaded");

  return lastUpload;
};
