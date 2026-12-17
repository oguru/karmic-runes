import { WAY_STONE_COUNT } from "@/constants/stones";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type HomeOrder } from "@/models/settings/HomeOrder";
import { type PublicStone } from "@/models/stones/PublicStone";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

import { type Page } from "./paging";
import {
  type EventCursor,
  getStone,
  listEvents,
  listLeadingStones,
  listStones,
  PUBLIC_SOURCE
} from "./stoneReads";

/**
 * Published runes, newest number first. Archived runes are unlisted. `limit` stays at or below 99
 * because D1 allows 100 bound parameters per statement.
 */
export const listPublishedStones = (
  db: D1Database,
  page: { before: number | null; limit: number }
): Promise<Page<PublicStoneSummary, number>> => listStones(db, PUBLIC_SOURCE, page);

/**
 * The published runes that lead the home page, chosen as the admin's `homeOrder` says: the
 * featured ones first and then the newest, or only the newest.
 */
export const listWayStones = (
  db: D1Database,
  homeOrder: HomeOrder
): Promise<PublicStoneSummary[]> =>
  listLeadingStones(db, PUBLIC_SOURCE, {
    featuredFirst: homeOrder === "featured",
    limit: WAY_STONE_COUNT
  });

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
 * The internal id and visibility of the `published` or `archived` rune with this public number,
 * or `null` for a draft or a number never issued. This reads the table rather than the views
 * because the views hide the internal id, which is what writes about a rune are keyed by.
 */
export const findPublicStoneByNumber = (
  db: D1Database,
  runeNumber: number
): Promise<{ id: number; visibility: PublicStone["visibility"] } | null> =>
  db
    .prepare(
      "SELECT id, visibility FROM stones WHERE number = ? AND visibility IN ('published', 'archived')"
    )
    .bind(runeNumber)
    .first<{ id: number; visibility: PublicStone["visibility"] }>();

export const publicImageExists = async (db: D1Database, id: string): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM public_images WHERE id = ?").bind(id).first()) !== null;
