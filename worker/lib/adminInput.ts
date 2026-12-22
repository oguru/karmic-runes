import { z } from "zod";

import { PEBBLE_SHAPES } from "@/constants/pebbles";
import { MAX_PHOTO_ZOOM, QUARTER_TURNS } from "@/constants/photoView";
import {
  HOME_ORDERS,
  MAX_STORAGE_CAP_BYTES,
  MAX_TRANSFORMATIONS_LIMIT,
  MODERATION_MODES
} from "@/constants/settings";
import {
  CHAPTER_LIMITS,
  IMAGE_ALT_LIMIT,
  KARMIC_POWER_LIMITS,
  MAX_RUNE_NUMBER,
  STONE_LIMITS
} from "@/constants/stones";
import { secondsFromDateOnly } from "@/utils/dates/dateOnly";
import { clampPhotoView } from "@/utils/photos/photoView";

import { IMAGE_ID } from "./photos/imageResponse";
import { traitsSchema } from "./traits";

const blankToNull = (value: string) => (value === "" ? null : value);

const optionalText = (max: number) => z.string().trim().max(max).transform(blankToNull);

const runeNumberSchema = z.int().min(1).max(MAX_RUNE_NUMBER).nullable();

export const newStoneSchema = z.object({ number: runeNumberSchema });

export const stoneFieldsSchema = z.object({
  number: runeNumberSchema,
  name: optionalText(STONE_LIMITS.name),
  tagline: optionalText(STONE_LIMITS.tagline),
  lore: z.string().trim().max(STONE_LIMITS.lore),
  paintedOn: z.union([z.literal(""), z.iso.date()]).transform(blankToNull),
  traits: traitsSchema,
  startingKarmicPower: z
    .string()
    .trim()
    .min(1)
    .transform(Number)
    .pipe(z.int().min(KARMIC_POWER_LIMITS.min).max(KARMIC_POWER_LIMITS.max)),
  featured: z.boolean(),
  pebble: z.literal(PEBBLE_SHAPES).nullable()
});

export type StoneUpdate = z.output<typeof stoneFieldsSchema>;

export const visibilitySchema = z.object({
  visibility: z.enum(["draft", "published", "archived"])
});

const releasedSchema = z.object({
  type: z.literal("released"),
  occurredOn: z.iso.date(),
  place: z.string().trim().min(1).max(CHAPTER_LIMITS.place),
  body: optionalText(CHAPTER_LIMITS.body)
});

const noteSchema = z.object({
  type: z.literal("note"),
  occurredOn: z.iso.date(),
  place: z.string(),
  body: z.string().trim().min(1).max(CHAPTER_LIMITS.body)
});

export const chapterFieldsSchema = z.union([releasedSchema, noteSchema]).transform((chapter) => ({
  type: chapter.type,
  occurredAt: secondsFromDateOnly(chapter.occurredOn),
  place: chapter.type === "released" ? chapter.place : null,
  body: blankToNull(chapter.body ?? "")
}));

export type ChapterUpdate = z.output<typeof chapterFieldsSchema>;

export const imageAltSchema = z.object({ alt: optionalText(IMAGE_ALT_LIMIT) });

export const imageViewSchema = z
  .object({
    turns: z
      .int()
      .min(0)
      .max(QUARTER_TURNS - 1),
    zoom: z.number().min(1).max(MAX_PHOTO_ZOOM),
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1)
  })
  .transform(clampPhotoView);

export const imageOrderSchema = z.object({
  ids: z.array(z.string().regex(IMAGE_ID)).min(1).max(99)
});

const countLimit = (max = Number.MAX_SAFE_INTEGER) => z.int().min(0).max(max);

export const settingsSchema = z.object({
  submissionsEnabled: z.boolean(),
  moderationMode: z.enum(MODERATION_MODES),
  homeOrder: z.enum(HOME_ORDERS),
  limitIpHour: countLimit(),
  limitIpDay: countLimit(),
  limitStoneDay: countLimit(),
  limitGlobalDay: countLimit(),
  limitPending: countLimit(),
  limitTransformationsMonth: countLimit(MAX_TRANSFORMATIONS_LIMIT),
  storageCapBytes: countLimit(MAX_STORAGE_CAP_BYTES)
});

export type SettingsUpdate = z.output<typeof settingsSchema>;
