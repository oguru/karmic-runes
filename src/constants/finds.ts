import { type EventOutcome } from "@/models/events/EventOutcome";

import { PHOTO_FIELD } from "./uploads";

export const FIND_FIELDS = {
  photo: PHOTO_FIELD,
  place: "place",
  outcome: "outcome",
  leftPlace: "leftPlace",
  comment: "comment"
} as const;

export const FIND_LIMITS = { place: 120, leftPlace: 120, comment: 500 };

export const MODERATION_NOTE_LIMIT = 300;

export const TURNSTILE_TOKEN_HEADER = "X-Turnstile-Token";
export const IDEMPOTENCY_HEADER = "Idempotency-Key";

export const FIND_OUTCOMES = ["left_in_place", "moved", "kept"] as const satisfies EventOutcome[];

export const FIND_OUTCOME_OPTIONS: { value: EventOutcome; label: string }[] = [
  { value: "left_in_place", label: "Left it where I found it" },
  { value: "moved", label: "Moved it somewhere new" },
  { value: "kept", label: "Kept it" }
];
