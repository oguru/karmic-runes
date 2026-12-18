import { type EventType } from "@/models/events/EventType";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type AdminStoneSummary } from "@/models/stones/AdminStoneSummary";
import { type PublicImage } from "@/models/stones/PublicImage";
import { type PublicStone } from "@/models/stones/PublicStone";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";
import { type PebbleShape } from "@/models/ui/PebbleShape";

import { calculateKarmicPower } from "./karmicPower";
import { type Page, toPage } from "./paging";
import { parseTraits } from "./traits";
import { describeWhereabouts, type WhereaboutsChapter } from "./whereabouts";

export type EventCursor = { occurredAt: number; id: number };

/**
 * Where rows are read from. The public source is the views, so what is visible stays decided in
 * one place; the admin source adds drafts and reads the approved chapters and photographs directly.
 * The views key runes by their public number, so in the public source `id` and `stone_id` are
 * numbers; in the admin source they are the internal ids, and `number` is the public number a
 * rune gets when first published (`s.number`, or `s.id` where the key already is the number).
 */
export type RowSource = {
  stones: string;
  number: string;
  events: string;
  images: string;
  listed: string;
};

export const PUBLIC_SOURCE: RowSource = {
  stones: "public_stones",
  number: "s.id",
  events: "public_events",
  images: "public_images",
  listed: "s.visibility = 'published'"
};

/** The columns of a photograph that are read, as `public_images` offers them. */
export const IMAGE_COLUMNS =
  "id, stone_id, event_id, role, sort_order, alt, width, height, view_turns, view_zoom, view_x, view_y";

export const ADMIN_SOURCE: RowSource = {
  stones: "stones",
  number: "s.number",
  events:
    "(SELECT id, stone_id, type, occurred_at, place, body FROM events WHERE status = 'approved')",
  images: `(SELECT ${IMAGE_COLUMNS} FROM images WHERE status = 'approved')`,
  listed: "1 = 1"
};

type StoneSummaryRow = {
  id: number;
  number: number | null;
  name: string | null;
  tagline: string | null;
  featured: 0 | 1;
  pebble: PebbleShape | null;
  visibility: StoneVisibility;
  whereabouts_type: WhereaboutsChapter["type"] | null;
  whereabouts_place: string | null;
};

type StoneRow<Visibility extends StoneVisibility> = Omit<StoneSummaryRow, "visibility"> & {
  visibility: Visibility;
  lore: string;
  painted_on: string | null;
  traits: string;
  karmic_power: number;
  chapter_count: number;
};

export type EventRow = {
  id: number;
  type: EventType;
  occurred_at: number;
  place: string | null;
  body: string | null;
};

export type ImageRow = {
  id: string;
  stone_id: number;
  event_id: number | null;
  alt: string | null;
  width: number;
  height: number;
  view_turns: number;
  view_zoom: number;
  view_x: number;
  view_y: number;
};

export const NO_CURSOR_ID = Number.MAX_SAFE_INTEGER;

const summaryColumns = ({ number }: RowSource) => `s.id, ${number} AS number, s.name, s.tagline,
  s.featured, s.pebble, s.visibility,
  w.type AS whereabouts_type, w.place AS whereabouts_place`;

/**
 * The latest whereabouts chapter is picked from the source's chapters (so visibility stays decided
 * there) and read back by primary key, which avoids materialising the whole view.
 */
const withWhereabouts = ({ stones, events }: RowSource) => `FROM ${stones} s
  LEFT JOIN events w ON w.id = (
    SELECT id FROM ${events}
    WHERE stone_id = s.id AND type IN ('released', 'found', 'moved')
    ORDER BY occurred_at DESC, id DESC LIMIT 1
  )`;

const placeholders = (count: number) => Array(count).fill("?").join(", ");

const toPublicImage = (row: ImageRow): PublicImage => ({
  id: row.id,
  alt: row.alt,
  width: row.width,
  height: row.height,
  view: { turns: row.view_turns, zoom: row.view_zoom, x: row.view_x, y: row.view_y }
});

const toWhereabouts = (row: StoneSummaryRow) =>
  describeWhereabouts(
    row.whereabouts_type && {
      type: row.whereabouts_type,
      place: row.whereabouts_place
    }
  );

const toStoneSummary = (row: StoneSummaryRow, portraits: PublicImage[]): AdminStoneSummary => ({
  id: row.id,
  number: row.number,
  name: row.name,
  tagline: row.tagline,
  featured: row.featured === 1,
  pebble: row.pebble,
  visibility: row.visibility,
  whereabouts: toWhereabouts(row),
  portraits
});

const IMAGE_OWNER_COLUMNS = { portrait: "stone_id", journey: "event_id" } as const;

export const listImages = async (
  db: D1Database,
  { images }: Pick<RowSource, "images">,
  role: keyof typeof IMAGE_OWNER_COLUMNS,
  ids: number[]
): Promise<ImageRow[]> => {
  if (ids.length === 0) return [];

  const { results } = await db
    .prepare(
      `SELECT id, stone_id, event_id, alt, width, height, view_turns, view_zoom, view_x, view_y
       FROM ${images}
       WHERE role = ? AND ${IMAGE_OWNER_COLUMNS[role]} IN (${placeholders(ids.length)})
       ORDER BY sort_order, id`
    )
    .bind(role, ...ids)
    .all<ImageRow>();

  return results;
};

export const groupImages = (rows: ImageRow[], keyOf: (row: ImageRow) => number | null) => {
  const groups = new Map<number | null, PublicImage[]>();

  for (const row of rows) {
    const key = keyOf(row);

    groups.set(key, [...(groups.get(key) ?? []), toPublicImage(row)]);
  }

  return groups;
};

const withPortraits = async (
  db: D1Database,
  source: RowSource,
  rows: StoneSummaryRow[]
): Promise<AdminStoneSummary[]> => {
  const portraitRows = await listImages(
    db,
    source,
    "portrait",
    rows.map(({ id }) => id)
  );
  const portraits = groupImages(portraitRows, (row) => row.stone_id);

  return rows.map((row) => toStoneSummary(row, portraits.get(row.id) ?? []));
};

/**
 * Listed runes, newest number first. `limit` stays at or below 99 because D1 allows 100 bound
 * parameters per statement.
 */
export const listStones = async (
  db: D1Database,
  source: RowSource,
  { before, limit }: { before: number | null; limit: number }
): Promise<Page<AdminStoneSummary, number>> => {
  const { results } = await db
    .prepare(
      `SELECT ${summaryColumns(source)} ${withWhereabouts(source)}
       WHERE ${source.listed} AND s.id < ?
       ORDER BY s.id DESC LIMIT ?`
    )
    .bind(before ?? NO_CURSOR_ID, limit + 1)
    .all<StoneSummaryRow>();
  const page = toPage(results, limit, (row) => row.id);

  return { items: await withPortraits(db, source, page.items), next: page.next };
};

/**
 * The first few listed runes, from the whole list rather than one page: the newest, or with
 * `featuredFirst` the featured ones before the newest.
 */
export const listLeadingStones = async (
  db: D1Database,
  source: RowSource,
  { featuredFirst, limit }: { featuredFirst: boolean; limit: number }
): Promise<AdminStoneSummary[]> => {
  const { results } = await db
    .prepare(
      `SELECT ${summaryColumns(source)} ${withWhereabouts(source)}
       WHERE ${source.listed}
       ORDER BY ${featuredFirst ? "s.featured DESC, " : ""}s.id DESC LIMIT ?`
    )
    .bind(limit)
    .all<StoneSummaryRow>();

  return withPortraits(db, source, results);
};

/**
 * One rune with its portraits, or `null` when the source does not show it.
 */
export const getStone = async <Visibility extends StoneVisibility>(
  db: D1Database,
  source: RowSource,
  id: number
): Promise<
  (Omit<PublicStone, "visibility"> & { visibility: Visibility; number: number | null }) | null
> => {
  const [stoneRow, portraitRows] = await Promise.all([
    db
      .prepare(
        `SELECT ${summaryColumns(source)}, s.lore, s.painted_on, s.traits, s.karmic_power,
           (SELECT COUNT(*) FROM ${source.events} WHERE stone_id = s.id) AS chapter_count
         ${withWhereabouts(source)}
         WHERE s.id = ?`
      )
      .bind(id)
      .first<StoneRow<Visibility>>(),
    listImages(db, source, "portrait", [id])
  ]);

  if (!stoneRow) return null;

  return {
    ...toStoneSummary(stoneRow, portraitRows.map(toPublicImage)),
    lore: stoneRow.lore,
    paintedOn: stoneRow.painted_on,
    traits: parseTraits(stoneRow.traits),
    startingKarmicPower: stoneRow.karmic_power,
    karmicPower: calculateKarmicPower(stoneRow.karmic_power, stoneRow.chapter_count),
    visibility: stoneRow.visibility
  };
};

export const toPublicEvent = (row: EventRow, images: PublicImage[]): PublicEvent => ({
  id: row.id,
  type: row.type,
  occurredAt: row.occurred_at,
  place: row.place,
  body: row.body,
  images
});

/**
 * Chapters of a rune, newest first, with their photographs. `limit` stays at or below 99 for the
 * same reason as `listStones`.
 */
export const listEvents = async (
  db: D1Database,
  source: RowSource,
  stoneId: number,
  { before, limit }: { before: EventCursor | null; limit: number }
): Promise<Page<PublicEvent, EventCursor>> => {
  const cursor = before ?? { occurredAt: NO_CURSOR_ID, id: NO_CURSOR_ID };
  const { results } = await db
    .prepare(
      `SELECT id, type, occurred_at, place, body FROM ${source.events}
       WHERE stone_id = ? AND (occurred_at < ? OR (occurred_at = ? AND id < ?))
       ORDER BY occurred_at DESC, id DESC LIMIT ?`
    )
    .bind(stoneId, cursor.occurredAt, cursor.occurredAt, cursor.id, limit + 1)
    .all<EventRow>();
  const page = toPage(results, limit, (row) => ({ occurredAt: row.occurred_at, id: row.id }));
  const imageRows = await listImages(
    db,
    source,
    "journey",
    page.items.map(({ id }) => id)
  );
  const images = groupImages(imageRows, (row) => row.event_id);

  return {
    items: page.items.map((row) => toPublicEvent(row, images.get(row.id) ?? [])),
    next: page.next
  };
};
