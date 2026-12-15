import { BOOT_ELEMENT_ID } from "@/constants/boot";
import { type BootData } from "@/models/api/BootData";
import { type BootPayload } from "@/models/api/BootPayload";

const readPayload = (): BootPayload | null => {
  const text = document.getElementById(BOOT_ELEMENT_ID)?.textContent;

  return text ? JSON.parse(text) : null;
};

let pendingPayload = readPayload();

/**
 * The page data the Worker inlined for this address, handed out once so later visits to the same
 * address fetch fresh data.
 */
export const takeBootData = (pathname: string): BootData | null => {
  if (pendingPayload?.path !== pathname) return null;

  const { data } = pendingPayload;

  pendingPayload = null;

  return data;
};
