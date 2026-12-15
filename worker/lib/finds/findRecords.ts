import { nowInSeconds } from "../nowInSeconds";
import { type FinaliseImageInput } from "../photos/imageRecords";
import { type FindInput } from "./findInput";

type FindReservationInput = {
  stoneId: number;
  submissionId: string;
  ipHash: string;
  input: FindInput;
};

export type FindStatus = FinaliseImageInput["status"];

export type FindReservation =
  { type: "reserved"; id: number } | { type: "repeated"; processing: boolean };

/**
 * Step one of recording a find: a `processing` chapter that nothing public can see, keyed by the
 * idempotency key. A second request with the same key reserves nothing and reports whether the
 * first is still being handled.
 */
export const reserveFind = async (
  db: D1Database,
  { stoneId, submissionId, ipHash, input }: FindReservationInput
): Promise<FindReservation> => {
  const now = nowInSeconds();
  const reserved = await db
    .prepare(
      `INSERT INTO events
         (stone_id, type, source, status, occurred_at, place, outcome, left_place, body,
          submission_id, ip_hash, created_at)
       VALUES (?, 'found', 'public', 'processing', ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (submission_id) DO NOTHING
       RETURNING id`
    )
    .bind(
      stoneId,
      now,
      input.place,
      input.outcome,
      input.leftPlace,
      input.comment,
      submissionId,
      ipHash,
      now
    )
    .first<{ id: number }>();

  if (reserved) return { type: "reserved", id: reserved.id };

  const existing = await db
    .prepare("SELECT status FROM events WHERE submission_id = ?")
    .bind(submissionId)
    .first<{ status: string }>();

  return { type: "repeated", processing: existing?.status === "processing" };
};

/**
 * Step three for the chapter: moves it out of `processing`. Returned unrun so it is batched with
 * its photograph.
 */
export const prepareFinaliseFind = (db: D1Database, id: number, status: FindStatus) =>
  db
    .prepare(
      "UPDATE events SET status = ?, moderated_at = ? WHERE id = ? AND status = 'processing'"
    )
    .bind(status, status === "approved" ? nowInSeconds() : null, id);
