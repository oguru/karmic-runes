const HEX_BYTE_LENGTH = 2;

/**
 * Lower-case hexadecimal SHA-256 of a string (as UTF-8) or of raw bytes. Uses Web Crypto, so it
 * runs unchanged in the Worker and in Node.
 */
export const sha256Hex = async (data: string | Uint8Array<ArrayBuffer>): Promise<string> => {
  const input = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", input));

  return Array.from(digest, (byte) => byte.toString(16).padStart(HEX_BYTE_LENGTH, "0")).join("");
};
