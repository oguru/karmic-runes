import { z } from "zod";

const CONTROL_CHARACTERS = /\p{Cc}/gu;
const WHITESPACE_RUNS = /\s+/g;

export const cleanText = (value: string) =>
  value.replace(CONTROL_CHARACTERS, " ").replace(WHITESPACE_RUNS, " ").trim();

const CONTROL_CHARACTERS_EXCEPT_NEWLINE = /(?!\n)\p{Cc}/gu;
const LINE_BREAKS = /\r\n?/g;
const SPACES_AND_TABS = /[^\S\n]+/g;
const SPACES_AROUND_NEWLINES = / ?\n ?/g;
const BLANK_LINE_RUNS = /\n{3,}/g;

const blankToNull = (value: string) => (value === "" ? null : value);

export const cleanParagraphs = (value: string) =>
  value
    .replace(LINE_BREAKS, "\n")
    .replace(CONTROL_CHARACTERS_EXCEPT_NEWLINE, " ")
    .replace(SPACES_AND_TABS, " ")
    .replace(SPACES_AROUND_NEWLINES, "\n")
    .replace(BLANK_LINE_RUNS, "\n\n")
    .trim();

/**
 * Plain single-line text from a visitor: control characters become spaces and whitespace runs
 * collapse. It must not be blank once cleaned and stay within `max`.
 */
export const requiredText = (max: number) =>
  z.string().transform(cleanText).pipe(z.string().min(1).max(max));

/**
 * Plain text that may run over several lines: line breaks are kept (as `\n`, with no more than one
 * blank line in a row) while other control characters and runs of spaces are cleaned as in
 * `requiredText`. It must not be blank once cleaned and stay within `max`.
 */
export const multilineText = (max: number) =>
  z.string().transform(cleanParagraphs).pipe(z.string().min(1).max(max));

/** A well-formed email address of at most `max` characters, trimmed of surrounding space. */
export const emailAddress = (max: number) => z.string().trim().max(max).pipe(z.email());

/**
 * An email address that may be missing or blank, which becomes null. It is stored in lower case so
 * the same address typed two ways is one address.
 */
export const optionalEmailAddress = (max: number) =>
  z
    .string()
    .optional()
    .transform((value) => (value ?? "").trim().toLowerCase())
    .pipe(z.union([z.literal(""), emailAddress(max)]))
    .transform(blankToNull);

/**
 * The same cleaning as `requiredText` for text that may be missing or blank, which becomes null.
 */
export const optionalText = (max: number) =>
  z
    .string()
    .optional()
    .transform((value) => cleanText(value ?? ""))
    .pipe(z.string().max(max))
    .transform(blankToNull);
