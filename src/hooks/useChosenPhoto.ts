import { useEffect, useState } from "react";

import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type ChosenPhoto } from "@/utils/photos/ChosenPhoto";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";

/**
 * The photograph being framed and the crop chosen for it so far. The photograph is closed when it
 * is replaced or cleared, or when the component goes away.
 */
export const useChosenPhoto = (): ChosenPhoto => {
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [crop, setCrop] = useState<PhotoCrop | null>(null);

  useEffect(() => () => photo?.close(), [photo]);

  const choose = (next: DecodedPhoto | null) => {
    setPhoto(next);
    setCrop(null);
  };

  return { photo, crop, setCrop, choose };
};
