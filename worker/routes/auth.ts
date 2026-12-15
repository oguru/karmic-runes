import { type Context, Hono } from "hono";
import { deleteCookie } from "hono/cookie";

import {
  SESSION_COOKIE_NAME,
  SIGN_IN_CALLBACK_PATH,
  SIGN_IN_PATH,
  SIGN_OUT_EVERYWHERE_PATH,
  SIGN_OUT_PATH
} from "@/constants/auth";
import { SITE_NAME } from "@/constants/site";

import { isAllowlisted, isTrustedRequest } from "../lib/adminSession";
import { escapeHtml } from "../lib/escapeHtml";
import { completeSignIn, startSignIn } from "../lib/googleSignIn";
import { saveTransaction, takeTransaction } from "../lib/oauthTransaction";
import {
  endAllSessions,
  endSession,
  findSession,
  readSessionToken,
  startSession
} from "../lib/sessions";

type AuthContext = Context<{ Bindings: Env }>;

const SIGN_IN_FAILED = "Sign-in could not be completed. Please try again.";

const notAuthorisedPage = (sub: string) =>
  `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">` +
  `<meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<meta name="robots" content="noindex"><title>Not authorised | ${SITE_NAME}</title></head>` +
  `<body><h1>Not authorised</h1>` +
  `<p>This Google account is not the admin's. Its identifier is <code>${escapeHtml(sub)}</code>.</p>` +
  `<p><a href="/">Back to the runes</a></p></body></html>`;

const clearSessionCookie = (context: AuthContext) => {
  deleteCookie(context, SESSION_COOKIE_NAME, { prefix: "host", secure: true, path: "/" });
};

const handleSignOut = async (
  context: AuthContext,
  end: (db: D1Database, token: string) => Promise<void>
) => {
  const { DB: db, PUBLIC_ORIGIN: origin } = context.env;
  const token = readSessionToken(context);
  const session = token ? await findSession(db, token) : null;

  if (!token || !session) {
    clearSessionCookie(context);

    return context.body(null, 204);
  }

  if (!isTrustedRequest(context.req.raw, origin, session.csrf_token)) {
    return context.body(null, 403);
  }

  await end(db, token);
  clearSessionCookie(context);

  return context.body(null, 204);
};

export const auth = new Hono<{ Bindings: Env }>();

auth.use("/auth/*", async (context, next) => {
  context.header("Cache-Control", "private, no-store");

  if (!context.env.GOOGLE_CLIENT_ID || !context.env.AUTH_COOKIE_SECRET) {
    return context.text("Sign-in is not configured.", 503);
  }

  await next();
});

auth.get(SIGN_IN_PATH, async (context) => {
  const { url, transaction } = await startSignIn(context.env);

  await saveTransaction(context, context.env.AUTH_COOKIE_SECRET, transaction);

  return context.redirect(url.toString());
});

auth.get(SIGN_IN_CALLBACK_PATH, async (context) => {
  const transaction = await takeTransaction(context, context.env.AUTH_COOKIE_SECRET);

  if (!transaction) return context.text(SIGN_IN_FAILED, 400);

  const sub = await completeSignIn(context.env, new URL(context.req.url), transaction).catch(
    (error: unknown) => {
      console.error("Admin sign-in failed", error instanceof Error ? error.name : "unknown");

      return null;
    }
  );

  if (!sub) return context.text(SIGN_IN_FAILED, 400);

  if (!isAllowlisted(context.env.ADMIN_GOOGLE_SUB, sub)) {
    return context.html(notAuthorisedPage(sub), 403);
  }

  await startSession(context, context.env.DB, sub);

  return context.redirect("/admin");
});

auth.post(SIGN_OUT_PATH, (context) => handleSignOut(context, endSession));

auth.post(SIGN_OUT_EVERYWHERE_PATH, (context) => handleSignOut(context, endAllSessions));
