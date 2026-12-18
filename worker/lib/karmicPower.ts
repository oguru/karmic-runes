/**
 * The only place the karmic power rule is written (data-model.md#stones). A rune holds its
 * starting power from its first chapter, the release, and every chapter after that adds the
 * starting power again: 10, 20, 30 and so on.
 */
export const calculateKarmicPower = (startingPower: number, chapterCount: number): number =>
  startingPower * Math.max(chapterCount, 1);
