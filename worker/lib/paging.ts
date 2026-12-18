import { type ApiPage } from "@/models/api/ApiPage";

export type Page<Item, Cursor> = { items: Item[]; next: Cursor | null };

export const STONES_PAGE_SIZE = 12;
export const EVENTS_PAGE_SIZE = 10;
export const QUEUE_PAGE_SIZE = 10;
export const REPORTS_PAGE_SIZE = 10;
export const MAIL_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

/**
 * Turns rows fetched with `limit + 1` into a page. `next` is set only when more rows exist.
 */
export const toPage = <Row, Cursor>(
  rows: Row[],
  limit: number,
  cursorOf: (row: Row) => Cursor
): Page<Row, Cursor> => {
  const items = rows.slice(0, limit);
  const last = items.at(-1);

  return { items, next: rows.length > limit && last ? cursorOf(last) : null };
};

export const toApiPage = <Item, Cursor>(
  { items, next }: Page<Item, Cursor>,
  encodeCursor: (cursor: Cursor) => string
): ApiPage<Item> => ({ items, next: next === null ? null : encodeCursor(next) });
