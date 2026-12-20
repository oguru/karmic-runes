import { z } from "zod";

import { FIND_FIELDS, FIND_LIMITS, MODERATION_NOTE_LIMIT } from "@/constants/finds";

import { optionalEmailAddress, optionalText, requiredText } from "../textInput";
import { FindRefusedError } from "./findRefusals";

const LINK_PATTERN = /https?:\/\/|www\./i;

const findSchema = z.object({
  place: requiredText(FIND_LIMITS.place),
  comment: optionalText(FIND_LIMITS.comment),
  email: optionalEmailAddress(FIND_LIMITS.email)
});

export type FindInput = z.output<typeof findSchema>;

/**
 * The text of a pending find as the admin leaves it, cleaned and limited like a submission. A
 * blank field clears that text, and a blank note leaves any earlier note in place.
 */
export const findEditSchema = z.object({
  place: optionalText(FIND_LIMITS.place),
  comment: optionalText(FIND_LIMITS.comment),
  note: optionalText(MODERATION_NOTE_LIMIT)
});

export type FindEdit = z.output<typeof findEditSchema>;

const readTextPart = (form: FormData, name: string) => {
  const value = form.get(name);

  return typeof value === "string" ? value : undefined;
};

/**
 * The text fields of a find, cleaned to plain single-line text and checked against their limits,
 * with the optional email address of a finder who wants to hear when someone else finds the rune.
 * Throws `FindRefusedError` when a required field is missing, any is too long or the address is not
 * one.
 */
export const parseFindInput = (form: FormData): FindInput => {
  const parsed = findSchema.safeParse({
    place: readTextPart(form, FIND_FIELDS.place),
    comment: readTextPart(form, FIND_FIELDS.comment),
    email: readTextPart(form, FIND_FIELDS.email)
  });

  if (parsed.success) return parsed.data;

  const emailRefused = parsed.error.issues.some(({ path }) => path[0] === FIND_FIELDS.email);

  throw new FindRefusedError(emailRefused ? "invalid_find_email" : "invalid_find");
};

/**
 * Whether any text carries a web address, which keeps a find waiting for the admin even when
 * finds normally publish at once.
 */
export const holdsLink = ({ place, comment }: FindInput) =>
  [place, comment].some((text) => text !== null && LINK_PATTERN.test(text));

export const IDEMPOTENCY_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
