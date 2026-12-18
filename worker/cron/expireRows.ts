import {
  MAIL_RETENTION_SECONDS,
  NETWORK_KEY_RETENTION_SECONDS,
  RATE_LIMIT_GRACE_SECONDS
} from "@/constants/retention";

type Expiry = {
  name: string;
  table: string;
  condition: string;
  apply: string;
  cutoff: (now: number) => number;
};

const NETWORK_KEY_CONDITION = "ip_hash IS NOT NULL AND created_at < ?1";

const EXPIRIES: Expiry[] = [
  {
    name: "rateLimits",
    table: "rate_limits",
    condition: "expires_at < ?1",
    apply: "DELETE FROM rate_limits",
    cutoff: (now) => now - RATE_LIMIT_GRACE_SECONDS
  },
  {
    name: "sessions",
    table: "admin_sessions",
    condition: "expires_at < ?1",
    apply: "DELETE FROM admin_sessions",
    cutoff: (now) => now
  },
  {
    name: "eventNetworkKeys",
    table: "events",
    condition: NETWORK_KEY_CONDITION,
    apply: "UPDATE events SET ip_hash = NULL",
    cutoff: (now) => now - NETWORK_KEY_RETENTION_SECONDS
  },
  {
    name: "reportNetworkKeys",
    table: "reports",
    condition: NETWORK_KEY_CONDITION,
    apply: "UPDATE reports SET ip_hash = NULL",
    cutoff: (now) => now - NETWORK_KEY_RETENTION_SECONDS
  },
  {
    name: "mail",
    table: "mail_messages",
    condition: "created_at < ?1",
    apply: "DELETE FROM mail_messages",
    cutoff: (now) => now - MAIL_RETENTION_SECONDS
  }
];

const expire = async (db: D1Database, expiry: Expiry, now: number, dryRun: boolean) => {
  const cutoff = expiry.cutoff(now);

  if (dryRun) {
    const row = await db
      .prepare(`SELECT COUNT(*) AS total FROM ${expiry.table} WHERE ${expiry.condition}`)
      .bind(cutoff)
      .first<{ total: number }>();

    return row?.total ?? 0;
  }

  const result = await db.prepare(`${expiry.apply} WHERE ${expiry.condition}`).bind(cutoff).run();

  return result.meta.changes;
};

/**
 * Deletes expired limiter rows, sessions and mail and clears network keys past their retention.
 * Returns the number of rows each touched; a dry run only counts them.
 */
export const expireRows = async (db: D1Database, now: number, dryRun: boolean) => {
  const counts = await Promise.all(EXPIRIES.map((expiry) => expire(db, expiry, now, dryRun)));

  return Object.fromEntries(EXPIRIES.map(({ name }, index) => [name, counts[index]]));
};
