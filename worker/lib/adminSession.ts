import { getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";

import { CSRF_HEADER, SESSION_COOKIE_NAME } from "@/constants/auth";
import { sha256Hex } from "@/utils/crypto/sha256Hex";

const READ_ONLY_METHODS = ["GET", "HEAD"];

type SessionRow = { sub: string; csrf_token: string };

const findSession = (db: D1Database, tokenHash: string) =>
  db
    .prepare("SELECT sub, csrf_token FROM admin_sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(tokenHash, Math.floor(Date.now() / 1000))
    .first<SessionRow>();

const isAllowlisted = (allowlist: string, sub: string) =>
  allowlist
    .split(",")
    .map((entry) => entry.trim())
    .includes(sub);

const isTrustedRequest = (request: Request, origin: string, csrfToken: string) =>
  request.headers.get(CSRF_HEADER) === csrfToken &&
  request.headers.get("Origin") === origin &&
  request.headers.get("Sec-Fetch-Site") !== "cross-site";

/**
 * Guards every `/api/admin` route: a live session whose `sub` is still on the allowlist and, for
 * anything that changes data, a matching CSRF token and origin. Refusals carry no detail.
 * Responses are never cacheable.
 */
export const requireAdmin = createMiddleware<{ Bindings: Env }>(async (context, next) => {
  context.header("Cache-Control", "private, no-store");

  const token = getCookie(context, SESSION_COOKIE_NAME, "host");
  const session = token ? await findSession(context.env.DB, await sha256Hex(token)) : null;

  if (!session) return context.body(null, 401);

  if (!isAllowlisted(context.env.ADMIN_GOOGLE_SUB, session.sub)) return context.body(null, 403);

  const request = context.req.raw;
  const isReadOnly = READ_ONLY_METHODS.includes(request.method);

  if (!isReadOnly && !isTrustedRequest(request, context.env.PUBLIC_ORIGIN, session.csrf_token)) {
    return context.body(null, 403);
  }

  await next();
});
