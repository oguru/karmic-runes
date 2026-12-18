import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { useImageRetry } from "@/hooks/useImageRetry";
import { type PublicImage } from "@/models/stones/PublicImage";
import { type PebbleShape } from "@/models/ui/PebbleShape";
import pebbles from "@/styles/pebbles.module.css";
import { classNames } from "@/utils/view/classNames";
import { getImageSrcSet, getImageUrl, getPhotoFraming } from "@/utils/view/images";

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
 * A photograph of a rune or of a find, shown as the admin framed it: turned, zoomed and moved
 * about within its frame, which leaves the stored photograph untouched. A `pebble` frame cuts it to
 * one of five organic outlines, a `snapshot` frame tucks it into a taped paper print and `plain` is
 * a simple inked border. `square` crops it square, and `morph` names it for the view transition
 * between a card and its page.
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
  const { sideways, style } = getPhotoFraming(image, square);
  const srcSet = getImageSrcSet(image, basePath);

  return (
    <div
      className={classNames(
        styles.frame,
        styles[frame],
        frame === "pebble" && pebbles.pebble,
        morph && styles.morph
      )}
      data-pebble={frame === "pebble" ? pebble : undefined}
    >
      <div className={classNames(styles.window, sideways && styles.sideways)} style={style}>
        <div className={styles.view}>
          <img
            key={attempt}
            onError={retry}
            className={styles.image}
            src={getImageUrl(image.id, "large", basePath)}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            width={image.width}
            height={image.height}
            alt={image.alt ?? ""}
            loading={priority ? undefined : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
        </div>
      </div>
    </div>
  );
};
