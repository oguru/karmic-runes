import { type AdminReport } from "@/models/reports/AdminReport";
import { type ReportReason } from "@/models/reports/ReportReason";

import { nowInSeconds } from "../nowInSeconds";
import { type Page, toPage } from "../paging";
import {
  ADMIN_SOURCE,
  type EventRow,
  groupImages,
  listImages,
  NO_CURSOR_ID,
  toPublicEvent
} from "../stoneReads";

type ReportRow = EventRow & {
  report_id: number;
  reason: ReportReason;
  note: string | null;
  reported_at: number;
  stone_id: number;
  stone_number: number;
  stone_name: string | null;
};

const OPEN_REPORT_CHAPTER = "(SELECT event_id FROM reports WHERE id = ?1 AND status = 'open')";

/**
 * Open reports, newest first, each with the chapter it names and that chapter's photographs.
 * `before` is the number of the last report already listed. `limit` stays at or below 99 because
 * D1 allows 100 bound parameters per statement.
 */
export const listOpenReports = async (
  db: D1Database,
  { before, limit }: { before: number | null; limit: number }
): Promise<Page<AdminReport, number>> => {
  const { results } = await db
    .prepare(
      `SELECT r.id AS report_id, r.reason, r.note, r.created_at AS reported_at,
         e.id, e.type, e.occurred_at, e.place, e.body,
         e.stone_id, s.number AS stone_number, s.name AS stone_name
       FROM reports r
       JOIN events e ON e.id = r.event_id
       JOIN stones s ON s.id = e.stone_id
       WHERE r.status = 'open' AND r.id < ?
       ORDER BY r.id DESC LIMIT ?`
    )
    .bind(before ?? NO_CURSOR_ID, limit + 1)
    .all<ReportRow>();
  const page = toPage(results, limit, (row) => row.report_id);
  const imageRows = await listImages(db, ADMIN_SOURCE, "journey", [
    ...new Set(page.items.map(({ id }) => id))
  ]);
  const images = groupImages(imageRows, (row) => row.event_id);

  return {
    items: page.items.map((row) => ({
      id: row.report_id,
      reason: row.reason,
      note: row.note,
      createdAt: row.reported_at,
      stoneId: row.stone_id,
      stoneNumber: row.stone_number,
      stoneName: row.stone_name,
      chapter: toPublicEvent(row, images.get(row.id) ?? [])
    })),
    next: page.next
  };
};

/**
 * Hides the chapter an open report names: the chapter and its photographs are rejected, which the
 * public views drop at once, and every open report on it is closed as actioned. Returns `false`
 * when the report is not open.
 */
export const hideReportedChapter = async (db: D1Database, id: number): Promise<boolean> => {
  const now = nowInSeconds();
  const [, , reports] = await db.batch([
    db
      .prepare(
        `UPDATE events SET status = 'rejected', moderated_at = ?2
         WHERE id = ${OPEN_REPORT_CHAPTER} AND status = 'approved'`
      )
      .bind(id, now),
    db
      .prepare(
        `UPDATE images SET status = 'rejected', moderated_at = ?2
         WHERE event_id = ${OPEN_REPORT_CHAPTER} AND status = 'approved'`
      )
      .bind(id, now),
    db
      .prepare(
        `UPDATE reports SET status = 'actioned', resolved_at = ?2
         WHERE status = 'open' AND event_id = ${OPEN_REPORT_CHAPTER}`
      )
      .bind(id, now)
  ]);

  return (reports?.meta.changes ?? 0) > 0;
};

/**
 * Closes an open report without changing anything public. Returns `false` when the report is not
 * open.
 */
export const dismissReport = async (db: D1Database, id: number): Promise<boolean> => {
  const { meta } = await db
    .prepare(
      "UPDATE reports SET status = 'dismissed', resolved_at = ? WHERE id = ? AND status = 'open'"
    )
    .bind(nowInSeconds(), id)
    .run();

  return meta.changes > 0;
};
