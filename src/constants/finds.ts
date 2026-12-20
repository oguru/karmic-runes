import { MAX_EMAIL_ADDRESS_LENGTH } from "./email";
import { PHOTO_FIELD } from "./uploads";

export const FIND_FIELDS = {
  photo: PHOTO_FIELD,
  place: "place",
  comment: "comment",
  email: "email"
} as const;

export const FIND_LIMITS = { place: 120, comment: 500, email: MAX_EMAIL_ADDRESS_LENGTH };

export const MODERATION_NOTE_LIMIT = 300;

export const IDEMPOTENCY_HEADER = "Idempotency-Key";
