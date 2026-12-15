import { type AdminChapterType } from "@/models/events/AdminChapterType";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

export const ELEMENTS = ["earth", "water", "fire", "air", "aether"] as const;
export const RARITIES = ["common", "uncommon", "rare", "epic", "legendary"] as const;

export const STONE_LIMITS = {
  name: 60,
  tagline: 140,
  lore: 4000,
  traits: 8,
  traitLabel: 24,
  traitValue: 80
};

export const CURSE_LABEL = "Curse";

export const STONE_PORTRAIT_SIZES = "(min-width: 48rem) 24rem, 80vw";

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
  name: "a name",
  portrait: "a portrait",
  release_place: "a release chapter with a place"
};
