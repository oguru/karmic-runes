import { type EventType } from "@/models/events/EventType";
import { type GlyphName } from "@/models/glyphs/GlyphName";

export const CHAPTER_GLYPHS: Record<EventType, GlyphName> = {
  released: "stone",
  found: "pin",
  moved: "arrow",
  note: "feather"
};
