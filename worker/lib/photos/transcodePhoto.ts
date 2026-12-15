import { IMAGE_VARIANT_SPECS } from "@/constants/uploads";
import { type ImageVariant } from "@/models/images/ImageVariant";
import { sha256Hex } from "@/utils/crypto/sha256Hex";

import { bytesToStream } from "./bytesToStream";
import { PhotoRefusedError } from "./photoErrors";
import { sanitiseWebp } from "./sanitiseWebp";
import { verifyWebp } from "./verifyWebp";

export type TranscodedPhoto = {
  variants: Record<ImageVariant, Uint8Array<ArrayBuffer>>;
  width: number;
  height: number;
  sha256: string;
};

const transcodeVariant = async (
  images: ImagesBinding,
  bytes: Uint8Array<ArrayBuffer>,
  variant: ImageVariant
) => {
  const { longEdge, quality } = IMAGE_VARIANT_SPECS[variant];

  try {
    const result = await images
      .input(bytesToStream(bytes))
      .transform({ width: longEdge, height: longEdge, fit: "scale-down" })
      .output({ format: "image/webp", quality, anim: false });
    const sanitised = sanitiseWebp(new Uint8Array(await result.response().arrayBuffer()));
    const { width, height } = await verifyWebp(images, sanitised, longEdge);

    return { bytes: sanitised, width, height };
  } catch (error) {
    if (error instanceof PhotoRefusedError) throw error;

    console.error("Image processing failed", error instanceof Error ? error.message : "unknown");
    throw new PhotoRefusedError("processing_failed");
  }
};

/**
 * Re-encodes an inspected upload into the large and thumbnail WebP variants. Every output is
 * sanitised and verified; nothing falls back to the original bytes. Dimensions and hash describe
 * the large variant.
 */
export const transcodePhoto = async (
  images: ImagesBinding,
  bytes: Uint8Array<ArrayBuffer>
): Promise<TranscodedPhoto> => {
  const [large, thumb] = await Promise.all([
    transcodeVariant(images, bytes, "large"),
    transcodeVariant(images, bytes, "thumb")
  ]);

  return {
    variants: { large: large.bytes, thumb: thumb.bytes },
    width: large.width,
    height: large.height,
    sha256: await sha256Hex(large.bytes)
  };
};
