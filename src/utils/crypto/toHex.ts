const HEX_BYTE_LENGTH = 2;

/**
 * Lower-case hexadecimal text for raw bytes.
 */
export const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(HEX_BYTE_LENGTH, "0")).join("");
