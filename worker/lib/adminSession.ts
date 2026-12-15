import { createMiddleware } from "hono/factory";

import { CSRF_HEADER } from "@/constants/auth";

import { findSession, readSessionToken, type SessionRow } from "./sessions";

export type AdminEnv = { Bindings: Env; Variables: { session: SessionRow } };

const READ_ONLY_METHODS = ["GET", "HEAD"];

/**
 * Whether `sub` is in the comma-separated allowlist. An unset allowlist (not yet configured in
 * the dashboard) allows nobody.
 */
export const isAllowlisted = (allowlist: string | undefined, sub: string) =>
  (allowlist ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "")
    .includes(sub);

export const isTrustedRequest = (request: Request, origin: string, csrfToken: string) =>
  request.headers.get(CSRF_HEADER) === csrfToken &&
  request.headers.get("Origin") === origin &&
  request.headers.get("Sec-Fetch-Site") !== "cross-site";

/**
 * Guards every `/api/admin` route: a live session whose `sub` is still on the allowlist and, for
 * anything that changes data, a matching CSRF token and origin. Refusals carry no detail.
 * Responses are never cacheable.
 */
export const requireAdmin = createMiddleware<AdminEnv>(async (context, next) => {
  context.header("Cache-Control", "private, no-store");

  const token = readSessionToken(context);
  const session = token ? await findSession(context.env.DB, token) : null;

  if (!session) return context.body(null, 401);

  if (!isAllowlisted(context.env.ADMIN_GOOGLE_SUB, session.sub)) return context.body(null, 403);

  const request = context.req.raw;
  const isReadOnly = READ_ONLY_METHODS.includes(request.method);

  if (!isReadOnly && !isTrustedRequest(request, context.env.PUBLIC_ORIGIN, session.csrf_token)) {
    return context.body(null, 403);
  }

  context.set("session", session);
  await next();
});
