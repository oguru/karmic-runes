import { type EventOutcome } from "@/models/events/EventOutcome";
import { type EventType } from "@/models/events/EventType";

export type WhereaboutsChapter = {
  type: Exclude<EventType, "note">;
  outcome: EventOutcome | null;
  place: string | null;
  leftPlace: string | null;
};

const WAITING = "Waiting to be released";
const UNKNOWN = "Whereabouts unknown";

/**
 * The only place the whereabouts rule is written (data-model.md#whereabouts). Takes the latest
 * approved chapter that affects whereabouts, or `null` when a published rune has none.
 */
export const describeWhereabouts = (chapter: WhereaboutsChapter | null): string => {
  if (!chapter) return WAITING;

  const { type, outcome, place, leftPlace } = chapter;

  if (type === "released") return place ? `Released at ${place}` : UNKNOWN;
  if (type === "moved") return place ? `Moved to ${place}` : UNKNOWN;
  if (outcome === "kept") return "Being looked after by a finder";
  if (outcome === "moved" && leftPlace) return `Left at ${leftPlace}`;
  if (outcome === "moved") return place ? `Moved on from ${place}` : UNKNOWN;

  return place ? `Last seen at ${place}` : UNKNOWN;
};
