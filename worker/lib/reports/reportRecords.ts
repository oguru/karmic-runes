import { nowInSeconds } from "../nowInSeconds";
import { type ReportInput } from "./reportInput";

/**
 * Whether a chapter can be reported: it is public and has a photograph the public can see.
 */
export const isReportable = async (db: D1Database, eventId: number): Promise<boolean> =>
  (await db
    .prepare(
      `SELECT 1 AS found FROM public_events e
       WHERE e.id = ? AND EXISTS (SELECT 1 FROM public_images i WHERE i.event_id = e.id)`
    )
    .bind(eventId)
    .first()) !== null;

/**
 * Stores an open report keyed to the reporter's network. Returns `false` when that network has
 * already reported the chapter, which stores nothing.
 */
export const insertReport = async (
  db: D1Database,
  { eventId, reason, note }: ReportInput,
  ipHash: string
): Promise<boolean> => {
  const { meta } = await db
    .prepare(
      `INSERT INTO reports (event_id, reason, note, ip_hash, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT DO NOTHING`
    )
    .bind(eventId, reason, note, ipHash, nowInSeconds())
    .run();

  return meta.changes > 0;
};
