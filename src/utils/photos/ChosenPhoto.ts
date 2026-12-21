import { type PhotoCrop } from "@/models/photos/PhotoCrop";

import { type DecodedPhoto } from "./DecodedPhoto";

/**
 * A photograph chosen but not yet sent, with the crop chosen for it so far. `choose(null)` clears
 * it.
 */
export type ChosenPhoto = {
  photo: DecodedPhoto | null;
  crop: PhotoCrop | null;
  setCrop: (crop: PhotoCrop) => void;
  choose: (photo: DecodedPhoto | null) => void;
};
