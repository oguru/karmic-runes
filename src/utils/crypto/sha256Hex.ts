import { toHex } from "./toHex";

/**
 * Lower-case hexadecimal SHA-256 of a string (as UTF-8) or of raw bytes. Uses Web Crypto, so it
 * runs unchanged in the Worker and in Node.
 */
export const sha256Hex = async (data: string | Uint8Array<ArrayBuffer>): Promise<string> => {
  const input = typeof data === "string" ? new TextEncoder().encode(data) : data;

  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", input)));
};
