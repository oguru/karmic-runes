import { ADMIN_CHAPTER_TYPES } from "@/constants/stones";
import { type AdminChapterType } from "@/models/events/AdminChapterType";
import { type EventType } from "@/models/events/EventType";

/**
 * Whether the admin may write chapters of this type. Finds come from visitors and are read-only.
 */
export const isAdminChapterType = (type: EventType): type is AdminChapterType =>
  ADMIN_CHAPTER_TYPES.some((adminType) => adminType === type);
