/**
 * The only place the karmic power rule is written (data-model.md#karmic-power). A rune holds its
 * starting power until its first chapter, the release, and every chapter after that doubles it.
 */
export const calculateKarmicPower = (startingPower: number, chapterCount: number): number =>
  Math.min(startingPower * 2 ** Math.max(chapterCount - 1, 0), Number.MAX_SAFE_INTEGER);
