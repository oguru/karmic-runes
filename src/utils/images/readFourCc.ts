const FOUR_CC_BYTES = 4;

/**
 * The four-character code (chunk type) that starts at `offset`, such as `RIFF` or `IDAT`.
 */
export const readFourCc = (bytes: Uint8Array, offset: number) =>
  String.fromCharCode(...bytes.subarray(offset, offset + FOUR_CC_BYTES));
