import { BYTES_PER_MEGABYTE, STORAGE_WARNING_RATIO } from "@/constants/settings";

const formatMegabytes = (bytes: number) => `${(bytes / BYTES_PER_MEGABYTE).toFixed(1)} MB`;

export const formatStorage = (usedBytes: number, capBytes: number) => {
  const amounts = `${formatMegabytes(usedBytes)} of ${formatMegabytes(capBytes)}`;

  return capBytes > 0 ? `${amounts} (${Math.round((usedBytes / capBytes) * 100)}%)` : amounts;
};

export const isStorageNearlyFull = (usedBytes: number, capBytes: number) =>
  usedBytes >= capBytes * STORAGE_WARNING_RATIO;
