import { z } from "zod";

const CONTROL_CHARACTERS = /\p{Cc}/gu;
const WHITESPACE_RUNS = /\s+/g;

const cleanText = (value: string) =>
  value.replace(CONTROL_CHARACTERS, " ").replace(WHITESPACE_RUNS, " ").trim();

const blankToNull = (value: string) => (value === "" ? null : value);

/**
 * Plain single-line text from a visitor: control characters become spaces and whitespace runs
 * collapse. It must not be blank once cleaned and stay within `max`.
 */
export const requiredText = (max: number) =>
  z.string().transform(cleanText).pipe(z.string().min(1).max(max));

/**
 * The same cleaning for text that may be missing or blank, which becomes null.
 */
export const optionalText = (max: number) =>
  z
    .string()
    .optional()
    .transform((value) => cleanText(value ?? ""))
    .pipe(z.string().max(max))
    .transform(blankToNull);
