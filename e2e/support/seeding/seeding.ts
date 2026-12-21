import { readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { SESSION_SECRET_BYTES } from "@/constants/auth";
import { SECONDS_PER_DAY } from "@/constants/time";
import { type EventType } from "@/models/events/EventType";
import { type Trait } from "@/models/stones/Trait";
import { createRandomToken } from "@/utils/crypto/randomToken";
import { sha256Hex } from "@/utils/crypto/sha256Hex";

import { E2E_ADMIN_SUB } from "../e2eEnvironment";

export type RuneState = "published" | "draft";
export type RuneFields = { name?: string; tagline?: string; lore?: string };
export type ChapterFields = { type: EventType; place?: string; comment?: string };
export type AdminSession = { token: string; csrfToken: string };
type SignInOptions = { sub?: string; expired?: boolean; altered?: boolean };

export const FIND_LIMIT_COLUMNS = {
  "each network": { hour: "limit_ip_hour", day: "limit_ip_day" },
  "each rune": { day: "limit_stone_day" },
  "the whole site": { day: "limit_global_day" }
} as const;

export type LimitedParty = keyof typeof FIND_LIMIT_COLUMNS;
export type LimitPeriod = "hour" | "day";

const FIRST_CHAPTER_AT = 1_793_491_200;
const ADMIN_CHAPTER_TYPES: EventType[] = ["released", "moved", "note"];

const openDatabase = () => {
  const stateDirectory = process.env.LOCAL_STATE_DIR;

  if (!stateDirectory) throw new Error("LOCAL_STATE_DIR is not set");

  const databaseDirectory = `${stateDirectory}/v3/d1/miniflare-D1DatabaseObject`;
  const databaseFile = readdirSync(databaseDirectory).find((file) => file.endsWith(".sqlite"));

  if (!databaseFile) throw new Error(`No local D1 database found in ${databaseDirectory}`);

  const database = new DatabaseSync(`${databaseDirectory}/${databaseFile}`);

  database.exec("PRAGMA busy_timeout = 5000");

  return database;
};

/**
 * The one place that establishes state: writes straight into the local D1 database the running
 * app reads. Each scenario starts from an empty set of runes.
 */
export const openSeeding = () => {
  const database = openDatabase();
  const now = Math.floor(Date.now() / 1000);

  const reset = () => {
    database.exec(`
      CREATE TABLE IF NOT EXISTS e2e_settings_defaults AS SELECT * FROM settings;
      DELETE FROM settings;
      INSERT INTO settings SELECT * FROM e2e_settings_defaults;
      DELETE FROM rate_limits;
      DELETE FROM admin_sessions;
      DELETE FROM watchers;
      DELETE FROM reports;
      DELETE FROM images;
      DELETE FROM events;
      DELETE FROM stones;
      DELETE FROM sqlite_sequence WHERE name IN ('stones', 'events');
    `);
  };

  const addRune = (runeNumber: number, state: RuneState, { name, tagline, lore }: RuneFields) => {
    database
      .prepare(
        `INSERT INTO stones (id, number, name, tagline, lore, visibility, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        runeNumber,
        state === "draft" ? null : runeNumber,
        name ?? null,
        tagline ?? null,
        lore ?? "",
        state,
        now,
        now
      );
  };

  const retireRune = (runeNumber: number) => {
    database.prepare("UPDATE stones SET visibility = 'archived' WHERE id = ?").run(runeNumber);
  };

  const switchSubmissionsOff = () => {
    database.exec("UPDATE settings SET submissions_enabled = 0");
  };

  const setFindLimit = (party: LimitedParty, period: LimitPeriod, count: number) => {
    const columns: Partial<Record<LimitPeriod, string>> = FIND_LIMIT_COLUMNS[party];
    const column = columns[period];

    if (!column) throw new Error(`There is no limit on finds for ${party} per ${period}`);

    database.prepare(`UPDATE settings SET ${column} = ?`).run(count);
  };

  const countPendingFinds = (runeNumber: number): number => {
    const row = database
      .prepare(
        `SELECT COUNT(*) AS total FROM events
         WHERE stone_id = ? AND type = 'found' AND source = 'public' AND status = 'pending'`
      )
      .get(runeNumber);

    return Number(row?.total);
  };

  const findPhotoId = (runeNumber: number, place: string): string => {
    const row = database
      .prepare(
        `SELECT i.id FROM images i JOIN events e ON e.id = i.event_id
         WHERE e.stone_id = ? AND e.type = 'found' AND e.source = 'public' AND e.place = ?`
      )
      .get(runeNumber, place);

    if (typeof row?.id !== "string") {
      throw new Error(`Rune ${runeNumber} has no find at "${place}" with a photograph`);
    }

    return row.id;
  };

  const setTraits = (runeNumber: number, traits: Trait[]) => {
    database
      .prepare("UPDATE stones SET traits = ? WHERE id = ?")
      .run(JSON.stringify(traits), runeNumber);
  };

  const addApprovedChapters = (runeNumber: number, chapters: ChapterFields[]) => {
    const insert = database.prepare(
      `INSERT INTO events
         (stone_id, type, source, status, occurred_at, place, body, created_at, moderated_at)
       VALUES (?, ?, ?, 'approved', ?, ?, ?, ?, ?)`
    );

    chapters.forEach(({ type, place, comment }, index) => {
      const source = ADMIN_CHAPTER_TYPES.includes(type) ? "admin" : "public";
      const occurredAt = FIRST_CHAPTER_AT + index * SECONDS_PER_DAY;

      insert.run(
        runeNumber,
        type,
        source,
        occurredAt,
        place || null,
        comment || null,
        occurredAt,
        occurredAt
      );
    });
  };

  const signInAdmin = async ({
    sub = E2E_ADMIN_SUB,
    expired = false,
    altered = false
  }: SignInOptions = {}): Promise<AdminSession> => {
    const session = {
      token: createRandomToken(SESSION_SECRET_BYTES),
      csrfToken: createRandomToken(SESSION_SECRET_BYTES)
    };

    database
      .prepare(
        `INSERT INTO admin_sessions (token_hash, sub, csrf_token, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        await sha256Hex(session.token),
        sub,
        session.csrfToken,
        now,
        expired ? now - SECONDS_PER_DAY : now + SECONDS_PER_DAY
      );

    return altered ? { ...session, token: `${session.token}x` } : session;
  };

  const expectNoRune = (runeNumber: number) => {
    const existing = database.prepare("SELECT id FROM stones WHERE id = ?").get(runeNumber);

    if (existing) throw new Error(`Rune ${runeNumber} already exists`);
  };

  const close = () => database.close();

  return {
    reset,
    addRune,
    retireRune,
    switchSubmissionsOff,
    setFindLimit,
    countPendingFinds,
    findPhotoId,
    setTraits,
    addApprovedChapters,
    signInAdmin,
    expectNoRune,
    close
  };
};

export type Seeding = ReturnType<typeof openSeeding>;
