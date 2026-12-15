import { type Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";

import {
  SESSION_COOKIE_NAME,
  SESSION_LIFETIME_SECONDS,
  SESSION_SECRET_BYTES
} from "@/constants/auth";
import { createRandomToken } from "@/utils/crypto/randomToken";
import { sha256Hex } from "@/utils/crypto/sha256Hex";

import { nowInSeconds } from "./nowInSeconds";

export type SessionRow = { sub: string; csrf_token: string };

export const readSessionToken = (context: Context) =>
  getCookie(context, SESSION_COOKIE_NAME, "host");

export const findSession = async (db: D1Database, token: string) =>
  db
    .prepare("SELECT sub, csrf_token FROM admin_sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await sha256Hex(token), nowInSeconds())
    .first<SessionRow>();

/**
 * Creates a session for `sub` with a token never used before, stores only the token's hash and
 * sets the cookie that carries it.
 */
export const startSession = async (context: Context, db: D1Database, sub: string) => {
  const token = createRandomToken(SESSION_SECRET_BYTES);
  const now = nowInSeconds();

  await db
    .prepare(
      `INSERT INTO admin_sessions (token_hash, sub, csrf_token, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(
      await sha256Hex(token),
      sub,
      createRandomToken(SESSION_SECRET_BYTES),
      now,
      now + SESSION_LIFETIME_SECONDS
    )
    .run();

  setCookie(context, SESSION_COOKIE_NAME, token, {
    prefix: "host",
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    path: "/",
    maxAge: SESSION_LIFETIME_SECONDS
  });
};

export const endSession = async (db: D1Database, token: string) => {
  await db
    .prepare("DELETE FROM admin_sessions WHERE token_hash = ?")
    .bind(await sha256Hex(token))
    .run();
};

export const endAllSessions = async (db: D1Database) => {
  await db.prepare("DELETE FROM admin_sessions").run();
};
