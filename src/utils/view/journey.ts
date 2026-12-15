import { type PublicEvent } from "@/models/events/PublicEvent";

const TRAVEL_TITLES = {
  released: { withPlace: "Released at", withoutPlace: "Released" },
  found: { withPlace: "Found at", withoutPlace: "Found" },
  moved: { withPlace: "Moved to", withoutPlace: "Moved" }
} as const;

export const describeChapterTitle = ({ type, place }: PublicEvent) => {
  if (type === "note") return "A note from the curator";

  const { withPlace, withoutPlace } = TRAVEL_TITLES[type];

  return place ? `${withPlace} ${place}` : withoutPlace;
};

export const describeOutcome = ({ outcome, leftPlace }: PublicEvent) => {
  if (outcome === "kept") return "Kept it";
  if (outcome === "left_in_place") return "Left it where it was found";
  if (outcome === "moved") return leftPlace ? `Moved it to ${leftPlace}` : "Moved it somewhere new";

  return null;
};
