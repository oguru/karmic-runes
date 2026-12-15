import { type Context } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { z } from "zod";

import { OAUTH_COOKIE_NAME, OAUTH_TRANSACTION_LIFETIME_SECONDS } from "@/constants/auth";

import { nowInSeconds } from "./nowInSeconds";

const transactionSchema = z.object({
  state: z.string(),
  nonce: z.string(),
  codeVerifier: z.string(),
  expiresAt: z.number()
});

export type OAuthTransaction = z.infer<typeof transactionSchema>;

/**
 * Remembers one sign-in attempt in a signed cookie, so nothing is written to the database
 * before Google has confirmed who signed in.
 */
export const saveTransaction = async (
  context: Context,
  secret: string,
  transaction: Omit<OAuthTransaction, "expiresAt">
) => {
  const expiresAt = nowInSeconds() + OAUTH_TRANSACTION_LIFETIME_SECONDS;

  await setSignedCookie(
    context,
    OAUTH_COOKIE_NAME,
    JSON.stringify({ ...transaction, expiresAt }),
    secret,
    {
      prefix: "host",
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
      maxAge: OAUTH_TRANSACTION_LIFETIME_SECONDS
    }
  );
};

/**
 * The sign-in attempt this browser started, or null when the cookie is missing, altered or
 * older than ten minutes. The cookie is cleared either way so it can be used once.
 */
export const takeTransaction = async (
  context: Context,
  secret: string
): Promise<OAuthTransaction | null> => {
  const value = await getSignedCookie(context, secret, OAUTH_COOKIE_NAME, "host");

  deleteCookie(context, OAUTH_COOKIE_NAME, { prefix: "host", secure: true, path: "/" });

  if (!value) return null;

  const parsed = transactionSchema.safeParse(JSON.parse(value));

  if (!parsed.success || parsed.data.expiresAt <= nowInSeconds()) return null;

  return parsed.data;
};
