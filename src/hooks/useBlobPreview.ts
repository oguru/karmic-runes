import { useEffect, useState } from "react";

type BlobPreview = { blob: Blob; url: string };

/**
 * Holds a blob together with an object URL to show it, and releases the URL once the blob is
 * replaced or cleared. Pass `null` to clear.
 */
export const useBlobPreview = () => {
  const [preview, setPreview] = useState<BlobPreview | null>(null);

  useEffect(() => {
    if (!preview) return;

    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const show = (blob: Blob | null) =>
    setPreview(blob ? { blob, url: URL.createObjectURL(blob) } : null);

  return [preview, show] as const;
};
