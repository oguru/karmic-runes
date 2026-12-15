import { readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { SESSION_SECRET_BYTES } from "@/constants/auth";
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

const SECONDS_PER_DAY = 86_400;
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
      DELETE FROM admin_sessions;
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
        `INSERT INTO stones (id, name, tagline, lore, visibility, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(runeNumber, name ?? null, tagline ?? null, lore ?? "", state, now, now);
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

  return { reset, addRune, setTraits, addApprovedChapters, signInAdmin, expectNoRune, close };
};

export type Seeding = ReturnType<typeof openSeeding>;
