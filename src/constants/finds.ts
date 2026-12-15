import { PHOTO_FIELD } from "./uploads";

export const FIND_FIELDS = {
  photo: PHOTO_FIELD,
  place: "place",
  comment: "comment"
} as const;

export const FIND_LIMITS = { place: 120, comment: 500 };

export const MODERATION_NOTE_LIMIT = 300;

export const IDEMPOTENCY_HEADER = "Idempotency-Key";
