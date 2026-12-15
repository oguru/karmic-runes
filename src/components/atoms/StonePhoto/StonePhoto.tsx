import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { useImageRetry } from "@/hooks/useImageRetry";
import { type PublicImage } from "@/models/stones/PublicImage";
import { classNames } from "@/utils/view/classNames";
import { getImageUrl, getThumbWidth } from "@/utils/view/images";

import styles from "./StonePhoto.module.css";

type StonePhotoProps = {
  image: PublicImage;
  sizes: string;
  shape?: "niche" | "plain";
  rarity?: string | null;
  priority?: boolean;
  basePath?: string;
};

export const StonePhoto = ({
  image,
  sizes,
  shape = "plain",
  rarity = null,
  priority = false,
  basePath = PUBLIC_IMAGES_PATH
}: StonePhotoProps) => {
  const { attempt, retry } = useImageRetry();

  return (
    <div className={classNames(styles.frame, styles[shape], rarity && styles[`rarity-${rarity}`])}>
      <img
        key={attempt}
        onError={retry}
        className={styles.image}
        src={getImageUrl(image.id, "large", basePath)}
        srcSet={`${getImageUrl(image.id, "thumb", basePath)} ${getThumbWidth(image)}w, ${getImageUrl(image.id, "large", basePath)} ${image.width}w`}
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
