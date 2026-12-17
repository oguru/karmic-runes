import { PUBLIC_IMAGES_PATH } from "@/constants/admin";
import { useImageRetry } from "@/hooks/useImageRetry";
import { type PublicImage } from "@/models/stones/PublicImage";
import { getImageSrcSet, getImageUrl } from "@/utils/view/images";

import styles from "./StonePhoto.module.css";

type StonePhotoProps = {
  image: PublicImage;
  sizes: string;
  priority?: boolean;
  basePath?: string;
};

export const StonePhoto = ({
  image,
  sizes,
  priority = false,
  basePath = PUBLIC_IMAGES_PATH
}: StonePhotoProps) => {
  const { attempt, retry } = useImageRetry();

  return (
    <div className={styles.frame}>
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
