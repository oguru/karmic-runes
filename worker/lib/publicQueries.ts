import { type PublicEvent } from "@/models/events/PublicEvent";
import { type PublicStone } from "@/models/stones/PublicStone";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

import { type Page } from "./paging";
import { type EventCursor, getStone, listEvents, listStones, PUBLIC_SOURCE } from "./stoneReads";

/**
 * Published runes, newest number first. Archived runes are unlisted. `limit` stays at or below 99
 * because D1 allows 100 bound parameters per statement.
 */
export const listPublishedStones = (
  db: D1Database,
  page: { before: number | null; limit: number }
): Promise<Page<PublicStoneSummary, number>> => listStones(db, PUBLIC_SOURCE, page);

/**
 * One published or archived rune, or `null` for a draft or a number never issued.
 */
export const getPublicStone = (db: D1Database, id: number): Promise<PublicStone | null> =>
  getStone<PublicStone["visibility"]>(db, PUBLIC_SOURCE, id);

/**
 * Approved chapters of a rune, newest first, with their approved photographs.
 */
export const listPublicEvents = (
  db: D1Database,
  stoneId: number,
  page: { before: EventCursor | null; limit: number }
): Promise<Page<PublicEvent, EventCursor>> => listEvents(db, PUBLIC_SOURCE, stoneId, page);

export const publicStoneExists = async (db: D1Database, id: number): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM public_stones WHERE id = ?").bind(id).first()) !== null;

/**
 * Whether a rune is `published` or `archived`, or `null` for a draft or a number never issued.
 */
export const getPublicVisibility = async (
  db: D1Database,
  id: number
): Promise<PublicStone["visibility"] | null> =>
  (
    await db
      .prepare("SELECT visibility FROM public_stones WHERE id = ?")
      .bind(id)
      .first<{ visibility: PublicStone["visibility"] }>()
  )?.visibility ?? null;

export const publicImageExists = async (db: D1Database, id: string): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM public_images WHERE id = ?").bind(id).first()) !== null;
