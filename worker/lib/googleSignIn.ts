import { createRemoteJWKSet, jwtVerify } from "jose";
import * as oauth from "oauth4webapi";

import { SIGN_IN_CALLBACK_PATH } from "@/constants/auth";

import { type OAuthTransaction } from "./oauthTransaction";

type GoogleConfig = Pick<Env, "GOOGLE_CLIENT_ID" | "GOOGLE_CLIENT_SECRET" | "PUBLIC_ORIGIN">;

const AUTHORISATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

const authorisationServer: oauth.AuthorizationServer = {
  issuer: "https://accounts.google.com",
  authorization_endpoint: AUTHORISATION_ENDPOINT,
  token_endpoint: TOKEN_ENDPOINT
};

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const redirectUri = ({ PUBLIC_ORIGIN }: GoogleConfig) => `${PUBLIC_ORIGIN}${SIGN_IN_CALLBACK_PATH}`;

/**
 * Starts a sign-in: the address to send the browser to, so Google asks who is signing in, and
 * the secrets to remember until it comes back. The account chooser is always shown and nothing
 * beyond the account's identifier and email is requested.
 */
export const startSignIn = async (config: GoogleConfig) => {
  const transaction = {
    state: oauth.generateRandomState(),
    nonce: oauth.generateRandomNonce(),
    codeVerifier: oauth.generateRandomCodeVerifier()
  };
  const url = new URL(AUTHORISATION_ENDPOINT);

  url.search = new URLSearchParams({
    client_id: config.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri(config),
    response_type: "code",
    scope: "openid email",
    state: transaction.state,
    nonce: transaction.nonce,
    code_challenge: await oauth.calculatePKCECodeChallenge(transaction.codeVerifier),
    code_challenge_method: "S256",
    prompt: "select_account"
  }).toString();

  return { url, transaction };
};

/**
 * Finishes a sign-in: checks `state`, trades the code for tokens, then verifies the ID token's
 * signature, issuer, audience, expiry and nonce itself. Resolves with Google's `sub` for the
 * account, or null when the token is not acceptable. Rejects when Google refuses the code.
 */
export const completeSignIn = async (
  config: GoogleConfig,
  callbackUrl: URL,
  { state, nonce, codeVerifier }: OAuthTransaction
): Promise<string | null> => {
  const client: oauth.Client = { client_id: config.GOOGLE_CLIENT_ID };
  const parameters = oauth.validateAuthResponse(authorisationServer, client, callbackUrl, state);
  const response = await oauth.authorizationCodeGrantRequest(
    authorisationServer,
    client,
    oauth.ClientSecretPost(config.GOOGLE_CLIENT_SECRET),
    parameters,
    redirectUri(config),
    codeVerifier
  );
  const { id_token: idToken } = await oauth.processAuthorizationCodeResponse(
    authorisationServer,
    client,
    response,
    { expectedNonce: nonce, requireIdToken: true }
  );

  if (!idToken) return null;

  const { payload } = await jwtVerify(idToken, googleKeys, {
    algorithms: ["RS256"],
    issuer: GOOGLE_ISSUERS,
    audience: config.GOOGLE_CLIENT_ID,
    requiredClaims: ["exp", "sub"]
  });

  if (payload.nonce !== nonce || payload.email_verified !== true) return null;

  return payload.sub ?? null;
};
