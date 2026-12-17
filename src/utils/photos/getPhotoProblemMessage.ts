import { PHOTO_PREPARE_FAILURE } from "@/constants/messages";

import { PhotoProblemError } from "./PhotoProblemError";

/** What to tell the person when a photograph fails: its own message if it has one. */
export const getPhotoProblemMessage = (error: unknown) =>
  error instanceof PhotoProblemError ? error.message : PHOTO_PREPARE_FAILURE;
