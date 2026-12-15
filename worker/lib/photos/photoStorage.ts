import { type ImageVariant } from "@/models/images/ImageVariant";

const photoKey = (id: string, variant: ImageVariant) => `img:${id}:${variant}`;

export const putPhoto = async (
  photos: KVNamespace,
  id: string,
  variants: Record<ImageVariant, Uint8Array<ArrayBuffer>>
) => {
  await Promise.all([
    photos.put(photoKey(id, "large"), variants.large),
    photos.put(photoKey(id, "thumb"), variants.thumb)
  ]);
};

/**
 * The stored bytes of one variant, or `null` when KV has none. `cacheTtl` lets the edge reuse the
 * value for that many seconds.
 */
export const getPhoto = (
  photos: KVNamespace,
  id: string,
  variant: ImageVariant,
  cacheTtl?: number
) => photos.get(photoKey(id, variant), { type: "arrayBuffer", cacheTtl });

export const deletePhoto = async (photos: KVNamespace, id: string) => {
  await Promise.all([photos.delete(photoKey(id, "large")), photos.delete(photoKey(id, "thumb"))]);
};
