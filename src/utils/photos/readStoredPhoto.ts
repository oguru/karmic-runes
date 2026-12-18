import { PhotoProblemError } from "./PhotoProblemError";
import { readPhoto } from "./readPhoto";

/**
 * Fetches a photograph the site already stores and decodes it, ready to be framed again. The
 * caller closes it when done.
 */
export const readStoredPhoto = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new PhotoProblemError("That photograph could not be loaded. Try again in a moment.");
  }

  return readPhoto(await response.blob());
};
