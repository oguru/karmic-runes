/** What the HEIC worker sends back: the upright pixels, or why it could not produce them. */
export type HeifDecodeResponse =
  | { type: "decoded"; width: number; height: number; pixels: Uint8ClampedArray<ArrayBuffer> }
  | { type: "unreadable" }
  | { type: "too_large" };
