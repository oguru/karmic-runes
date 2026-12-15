/** A chosen photograph decoded upright. `close` releases it once it is no longer needed. */
export type DecodedPhoto = {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};
