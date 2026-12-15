import { type EventOutcome } from "@/models/events/EventOutcome";
import { type EventType } from "@/models/events/EventType";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type PublicImage } from "@/models/stones/PublicImage";
import { type PublicStone } from "@/models/stones/PublicStone";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

import { type Page, toPage } from "./paging";
import { parseTraits } from "./traits";
import { describeWhereabouts, type WhereaboutsChapter } from "./whereabouts";

export type EventCursor = { occurredAt: number; id: number };

type StoneSummaryRow = {
  id: number;
  name: string | null;
  tagline: string | null;
  element: string | null;
  rarity: string | null;
  featured: 0 | 1;
  whereabouts_type: WhereaboutsChapter["type"] | null;
  whereabouts_outcome: WhereaboutsChapter["outcome"];
  whereabouts_place: string | null;
  whereabouts_left_place: string | null;
};

type StoneRow = StoneSummaryRow & {
  lore: string;
  painted_on: string | null;
  traits: string;
  visibility: PublicStone["visibility"];
};

type EventRow = {
  id: number;
  type: EventType;
  occurred_at: number;
  place: string | null;
  outcome: EventOutcome | null;
  left_place: string | null;
  body: string | null;
};

type ImageRow = {
  id: string;
  stone_id: number;
  event_id: number | null;
  alt: string | null;
  width: number;
  height: number;
};

const NO_CURSOR_ID = Number.MAX_SAFE_INTEGER;

const SUMMARY_COLUMNS = `s.id, s.name, s.tagline, s.element, s.rarity, s.featured,
  w.type AS whereabouts_type, w.outcome AS whereabouts_outcome,
  w.place AS whereabouts_place, w.left_place AS whereabouts_left_place`;

/**
 * The latest whereabouts chapter is picked by the public view (so visibility stays decided there)
 * and read back by primary key, which avoids materialising the whole view.
 */
const WITH_WHEREABOUTS = `FROM public_stones s
  LEFT JOIN events w ON w.id = (
    SELECT id FROM public_events
    WHERE stone_id = s.id AND type IN ('released', 'found', 'moved')
    ORDER BY occurred_at DESC, id DESC LIMIT 1
  )`;

const placeholders = (count: number) => Array(count).fill("?").join(", ");

const toPublicImage = ({ id, alt, width, height }: ImageRow): PublicImage => ({
  id,
  alt,
  width,
  height
});

const toWhereabouts = (row: StoneSummaryRow) =>
  describeWhereabouts(
    row.whereabouts_type && {
      type: row.whereabouts_type,
      outcome: row.whereabouts_outcome,
      place: row.whereabouts_place,
      leftPlace: row.whereabouts_left_place
    }
  );

const toStoneSummary = (row: StoneSummaryRow, portraits: PublicImage[]): PublicStoneSummary => ({
  id: row.id,
  name: row.name,
  tagline: row.tagline,
  element: row.element,
  rarity: row.rarity,
  featured: row.featured === 1,
  whereabouts: toWhereabouts(row),
  portraits
});

const IMAGE_OWNER_COLUMNS = { portrait: "stone_id", journey: "event_id" } as const;

const listImages = async (
  db: D1Database,
  role: keyof typeof IMAGE_OWNER_COLUMNS,
  ids: number[]
): Promise<ImageRow[]> => {
  if (ids.length === 0) return [];

  const { results } = await db
    .prepare(
      `SELECT id, stone_id, event_id, alt, width, height FROM public_images
       WHERE role = ? AND ${IMAGE_OWNER_COLUMNS[role]} IN (${placeholders(ids.length)})
       ORDER BY sort_order, id`
    )
    .bind(role, ...ids)
    .all<ImageRow>();

  return results;
};

const groupImages = (rows: ImageRow[], keyOf: (row: ImageRow) => number | null) => {
  const groups = new Map<number | null, PublicImage[]>();

  for (const row of rows) {
    const key = keyOf(row);

    groups.set(key, [...(groups.get(key) ?? []), toPublicImage(row)]);
  }

  return groups;
};

/**
 * Published runes, newest number first. Archived runes are unlisted. `limit` stays at or below 99
 * because D1 allows 100 bound parameters per statement.
 */
export const listPublishedStones = async (
  db: D1Database,
  { before, limit }: { before: number | null; limit: number }
): Promise<Page<PublicStoneSummary, number>> => {
  const { results } = await db
    .prepare(
      `SELECT ${SUMMARY_COLUMNS} ${WITH_WHEREABOUTS}
       WHERE s.visibility = 'published' AND s.id < ?
       ORDER BY s.id DESC LIMIT ?`
    )
    .bind(before ?? NO_CURSOR_ID, limit + 1)
    .all<StoneSummaryRow>();
  const page = toPage(results, limit, (row) => row.id);
  const portraitRows = await listImages(
    db,
    "portrait",
    page.items.map(({ id }) => id)
  );
  const portraits = groupImages(portraitRows, (row) => row.stone_id);

  return {
    items: page.items.map((row) => toStoneSummary(row, portraits.get(row.id) ?? [])),
    next: page.next
  };
};

/**
 * One published or archived rune, or `null` for a draft or a number never issued.
 */
export const getPublicStone = async (db: D1Database, id: number): Promise<PublicStone | null> => {
  const [stoneRow, portraitRows] = await Promise.all([
    db
      .prepare(
        `SELECT ${SUMMARY_COLUMNS}, s.lore, s.painted_on, s.traits, s.visibility ${WITH_WHEREABOUTS}
         WHERE s.id = ?`
      )
      .bind(id)
      .first<StoneRow>(),
    listImages(db, "portrait", [id])
  ]);

  if (!stoneRow) return null;

  return {
    ...toStoneSummary(stoneRow, portraitRows.map(toPublicImage)),
    lore: stoneRow.lore,
    paintedOn: stoneRow.painted_on,
    traits: parseTraits(stoneRow.traits),
    visibility: stoneRow.visibility
  };
};

/**
 * Approved chapters of a rune, newest first, with their approved photographs. `limit` stays at or
 * below 99 for the same reason as `listPublishedStones`.
 */
export const listPublicEvents = async (
  db: D1Database,
  stoneId: number,
  { before, limit }: { before: EventCursor | null; limit: number }
): Promise<Page<PublicEvent, EventCursor>> => {
  const cursor = before ?? { occurredAt: NO_CURSOR_ID, id: NO_CURSOR_ID };
  const { results } = await db
    .prepare(
      `SELECT id, type, occurred_at, place, outcome, left_place, body FROM public_events
       WHERE stone_id = ? AND (occurred_at < ? OR (occurred_at = ? AND id < ?))
       ORDER BY occurred_at DESC, id DESC LIMIT ?`
    )
    .bind(stoneId, cursor.occurredAt, cursor.occurredAt, cursor.id, limit + 1)
    .all<EventRow>();
  const page = toPage(results, limit, (row) => ({ occurredAt: row.occurred_at, id: row.id }));
  const imageRows = await listImages(
    db,
    "journey",
    page.items.map(({ id }) => id)
  );
  const images = groupImages(imageRows, (row) => row.event_id);

  return {
    items: page.items.map((row) => ({
      id: row.id,
      type: row.type,
      occurredAt: row.occurred_at,
      place: row.place,
      outcome: row.outcome,
      leftPlace: row.left_place,
      body: row.body,
      images: images.get(row.id) ?? []
    })),
    next: page.next
  };
};

export const publicStoneExists = async (db: D1Database, id: number): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM public_stones WHERE id = ?").bind(id).first()) !== null;

export const publicImageExists = async (db: D1Database, id: string): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM public_images WHERE id = ?").bind(id).first()) !== null;
