import { SECONDS_PER_DAY, SECONDS_PER_MINUTE } from "./time";

export const SESSION_COOKIE_NAME = "kr_session";
export const SESSION_COOKIE_SENT_NAME = `__Host-${SESSION_COOKIE_NAME}`;
export const OAUTH_COOKIE_NAME = "kr_oauth";
export const CSRF_HEADER = "X-CSRF-Token";

export const SESSION_LIFETIME_SECONDS = 14 * SECONDS_PER_DAY;
export const OAUTH_TRANSACTION_LIFETIME_SECONDS = 10 * SECONDS_PER_MINUTE;
export const SESSION_SECRET_BYTES = 32;

export const SIGN_IN_PATH = "/auth/google";
export const SIGN_IN_CALLBACK_PATH = "/auth/google/callback";
export const SIGN_OUT_PATH = "/auth/logout";
export const SIGN_OUT_EVERYWHERE_PATH = "/auth/logout-everywhere";
export const ADMIN_SESSION_PATH = "/api/admin/session";

export const REFUSED_STATUSES = [401, 403];
