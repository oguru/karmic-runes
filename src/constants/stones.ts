import { type AdminChapterType } from "@/models/events/AdminChapterType";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

export const STONE_LIMITS = {
  name: 60,
  tagline: 140,
  lore: 4000,
  traits: 8,
  traitLabel: 24,
  traitValue: 80
};

export const KARMIC_POWER_LIMITS = { min: 1, max: 1_000_000 };

export const MAX_RUNE_NUMBER = 999_999_999;

/** How many numbers beyond the highest one in use are offered when choosing a rune's number. */
export const RUNE_NUMBER_LOOKAHEAD = 100;

export const CURSE_LABEL = "Curse";

export const STONE_PORTRAIT_SIZES = "(min-width: 48rem) 24rem, 80vw";

export const PORTRAIT_ASPECT = 1;

export const WAY_STONE_COUNT = 3;

export const CHAPTER_LIMITS = { place: 120, body: 1000 };
export const IMAGE_ALT_LIMIT = 200;

export const ADMIN_CHAPTER_TYPES: readonly AdminChapterType[] = ["released", "note"];

export const VISIBILITY_TRANSITIONS: Record<
  StoneVisibility,
  { to: StoneVisibility; label: string }[]
> = {
  draft: [{ to: "published", label: "Publish" }],
  published: [
    { to: "draft", label: "Unpublish" },
    { to: "archived", label: "Archive" }
  ],
  archived: [{ to: "published", label: "Reinstate" }]
};

export const VISIBILITY_LABELS: Record<StoneVisibility, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Retired"
};

export const PUBLISH_REQUIREMENT_LABELS: Record<PublishRequirement, string> = {
  number: "a number",
  name: "a name",
  portrait: "a portrait",
  release_place: "a release chapter with a place"
};
