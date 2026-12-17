import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { useImageRetry } from "@/hooks/useImageRetry";
import { type PublicImage } from "@/models/stones/PublicImage";
import { type PebbleShape } from "@/models/ui/PebbleShape";
import pebbles from "@/styles/pebbles.module.css";
import { classNames } from "@/utils/view/classNames";
import { getImageSrcSet, getImageUrl } from "@/utils/view/images";

import styles from "./StonePhoto.module.css";

type StonePhotoFrame = "pebble" | "snapshot" | "plain";

type StonePhotoProps = {
  image: PublicImage;
  sizes: string;
  priority?: boolean;
  basePath?: string;
  frame?: StonePhotoFrame;
  pebble?: PebbleShape;
  square?: boolean;
  morph?: boolean;
};

/**
 * A photograph of a rune or of a find. A `pebble` frame cuts it to one of five organic outlines, a
 * `snapshot` frame tucks it into a taped paper print and `plain` is a simple inked border. `square`
 * crops it square, and `morph` names it for the view transition between a card and its page.
 */
export const StonePhoto = ({
  image,
  sizes,
  priority = false,
  basePath = PUBLIC_IMAGES_PATH,
  frame = "pebble",
  pebble = 1,
  square = false,
  morph = false
}: StonePhotoProps) => {
  const { attempt, retry } = useImageRetry();

  return (
    <div
      className={classNames(
        styles.frame,
        styles[frame],
        frame === "pebble" && pebbles.pebble,
        square && styles.square,
        morph && styles.morph
      )}
      data-pebble={frame === "pebble" ? pebble : undefined}
    >
      <img
        key={attempt}
        onError={retry}
        className={styles.image}
        src={getImageUrl(image.id, "large", basePath)}
        srcSet={getImageSrcSet(image, basePath)}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt ?? ""}
        loading={priority ? undefined : "lazy"}
        fetchPriority={priority ? "high" : undefined}
      />
    </div>
  );
};
