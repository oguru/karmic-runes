import { type Context } from "hono";

import { isAdminChapterType } from "@/utils/events/isAdminChapterType";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { getChapter } from "./adminEventQueries";
import { type AdminEnv } from "./adminSession";

/**
 * The chapter in the path when the admin may change it: only chapters the admin writes (releases
 * and notes), never a finder's.
 */
export const findAdminChapter = async (context: Context<AdminEnv>) => {
  const id = parseRuneNumber(context.req.param("id") ?? "");
  const chapter = id === null ? null : await getChapter(context.env.DB, id);

  return id !== null && chapter && isAdminChapterType(chapter.type) ? { id, ...chapter } : null;
};
