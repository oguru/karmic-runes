import { type EventType } from "@/models/events/EventType";

export type WhereaboutsChapter = {
  type: Exclude<EventType, "note">;
  place: string | null;
};

const WAITING = "Waiting to be released";
const UNKNOWN = "Whereabouts unknown";

/**
 * The only place the whereabouts rule is written (data-model.md#whereabouts). Takes the latest
 * approved chapter that affects whereabouts, or `null` when a published rune has none.
 */
export const describeWhereabouts = (chapter: WhereaboutsChapter | null): string => {
  if (!chapter) return WAITING;

  const { type, place } = chapter;

  if (!place) return UNKNOWN;
  if (type === "released") return `Released at ${place}`;
  if (type === "moved") return `Moved to ${place}`;

  return `Last seen at ${place}`;
};
