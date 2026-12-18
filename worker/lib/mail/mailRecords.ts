import { type MailMessage } from "@/models/mail/MailMessage";
import { type MailDirection, type MailOrigin, type MailSummary } from "@/models/mail/MailSummary";

import { nowInSeconds } from "../nowInSeconds";
import { type Page, toPage } from "../paging";

export type MailRow = {
  id: number;
  direction: MailDirection;
  origin: MailOrigin;
  correspondent_name: string | null;
  correspondent_email: string;
  subject: string;
  body: string;
  message_id: string | null;
  is_partial: number;
  created_at: number;
  read_at: number | null;
};

type SummaryRow = Omit<MailRow, "body" | "message_id" | "is_partial">;

export type NewMail = {
  direction: MailDirection;
  origin: MailOrigin;
  correspondentName: string | null;
  correspondentEmail: string;
  subject: string;
  body: string;
  messageId?: string | null;
  isPartial?: boolean;
};

const CONVERSATION_LIMIT = 100;
const SUMMARY_COLUMNS =
  "id, direction, origin, correspondent_name, correspondent_email, subject, created_at, read_at";
const ALL_COLUMNS = `${SUMMARY_COLUMNS}, body, message_id, is_partial`;

const toMailSummary = (row: SummaryRow): MailSummary => ({
  id: row.id,
  direction: row.direction,
  origin: row.origin,
  correspondentName: row.correspondent_name,
  correspondentEmail: row.correspondent_email,
  subject: row.subject,
  createdAt: row.created_at,
  unread: row.read_at === null
});

const toMailMessage = (row: MailRow): MailMessage => ({
  ...toMailSummary(row),
  body: row.body,
  isPartial: row.is_partial === 1
});

/**
 * Stores a message and returns its id. Mail sent from here counts as read; anything received waits
 * unread until the admin opens its conversation.
 */
export const insertMail = async (
  db: D1Database,
  {
    direction,
    origin,
    correspondentName,
    correspondentEmail,
    subject,
    body,
    messageId = null,
    isPartial = false
  }: NewMail
): Promise<number> => {
  const now = nowInSeconds();
  const { meta } = await db
    .prepare(
      `INSERT INTO mail_messages
         (direction, origin, correspondent_name, correspondent_email, subject, body, message_id,
          is_partial, created_at, read_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      direction,
      origin,
      correspondentName,
      correspondentEmail,
      subject,
      body,
      messageId,
      isPartial ? 1 : 0,
      now,
      direction === "sent" ? now : null
    )
    .run();

  return meta.last_row_id;
};

/**
 * Messages from newest to oldest, without their bodies. `before` is the id of the last message
 * already listed.
 */
export const listMail = async (
  db: D1Database,
  { before, limit }: { before: number | null; limit: number }
): Promise<Page<MailSummary, number>> => {
  const { results } = await db
    .prepare(`SELECT ${SUMMARY_COLUMNS} FROM mail_messages WHERE id < ? ORDER BY id DESC LIMIT ?`)
    .bind(before ?? Number.MAX_SAFE_INTEGER, limit + 1)
    .all<SummaryRow>();
  const page = toPage(results, limit, (row) => row.id);

  return { items: page.items.map(toMailSummary), next: page.next };
};

export const findMail = (db: D1Database, id: number) =>
  db.prepare(`SELECT ${ALL_COLUMNS} FROM mail_messages WHERE id = ?`).bind(id).first<MailRow>();

/**
 * Every message to or from one address, newest first, and marks the received ones read. The
 * `unread` flags returned are as they were before this read, so the page can point out what is new.
 */
export const readConversation = async (
  db: D1Database,
  correspondentEmail: string
): Promise<MailMessage[]> => {
  const [conversation] = await db.batch<MailRow>([
    db
      .prepare(
        `SELECT ${ALL_COLUMNS} FROM mail_messages WHERE correspondent_email = ?
         ORDER BY id DESC LIMIT ?`
      )
      .bind(correspondentEmail, CONVERSATION_LIMIT),
    db
      .prepare(
        "UPDATE mail_messages SET read_at = ? WHERE correspondent_email = ? AND read_at IS NULL"
      )
      .bind(nowInSeconds(), correspondentEmail)
  ]);

  return conversation.results.map(toMailMessage);
};

/** Deletes a message. Returns `false` when it no longer exists. */
export const deleteMail = async (db: D1Database, id: number): Promise<boolean> => {
  const { meta } = await db.prepare("DELETE FROM mail_messages WHERE id = ?").bind(id).run();

  return meta.changes > 0;
};

export const countMail = async (db: D1Database): Promise<number> => {
  const row = await db.prepare("SELECT COUNT(*) AS total FROM mail_messages").first<{
    total: number;
  }>();

  return row?.total ?? 0;
};
