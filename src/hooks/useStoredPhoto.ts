import { useEffect, useState } from "react";

import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { getPhotoProblemMessage } from "@/utils/photos/getPhotoProblemMessage";
import { readStoredPhoto } from "@/utils/photos/readStoredPhoto";

/**
 * Loads a photograph the site stores, for framing it again. `photo` is null until it is ready, or
 * for good if loading failed, in which case `problem` says why. The photograph is closed when the
 * address changes or the component goes away.
 */
export const useStoredPhoto = (url: string) => {
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loaded: DecodedPhoto | null = null;

    readStoredPhoto(url)
      .then((decoded) => {
        if (cancelled) return decoded.close();

        loaded = decoded;
        setPhoto(decoded);
      })
      .catch((error: unknown) => {
        if (!cancelled) setProblem(getPhotoProblemMessage(error));
      });

    return () => {
      cancelled = true;
      loaded?.close();
    };
  }, [url]);

  return { photo, problem };
};
