/**
 * Throwaway proof-of-concept Worker for Phase 0 (POC-2 to POC-5 and POC-7). Deleted at the end of
 * the phase. Every route needs the POC_TOKEN secret, as a `x-poc-token` header or a `token` query
 * parameter. Run it with `poc/run.mjs`; see `poc/README.md`.
 */
import { sha256Hex } from "@/utils/crypto/sha256Hex";

import { bytesToStream } from "../worker/lib/photos/bytesToStream";
import { PhotoRefusedError } from "../worker/lib/photos/photoErrors";
import { storePhotoUpload } from "../worker/lib/photos/storePhotoUpload";

type PocEnv = {
  DB: D1Database;
  PHOTOS: KVNamespace;
  IMAGES: ImagesBinding;
  POC_TOKEN?: string;
  LIMITER?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
};

type Handler = (request: Request, env: PocEnv, url: URL) => Promise<Response>;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json" }
  });

const describeError = (error: unknown) =>
  error instanceof Error
    ? { name: error.name, message: error.message }
    : { name: "unknown", message: String(error) };

const colo = (request: Request) => (request.cf as { colo?: string } | undefined)?.colo ?? null;

const readBytes = async (request: Request) => new Uint8Array(await request.arrayBuffer());

const sameBytes = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

const fourCc = (bytes: Uint8Array, offset: number) =>
  String.fromCharCode(...bytes.subarray(offset, offset + 4));

const VP8X_FLAGS = [
  [0x20, "icc"],
  [0x10, "alpha"],
  [0x08, "exif"],
  [0x04, "xmp"],
  [0x02, "animation"]
] as const;

/** The RIFF chunks as the service wrote them, without the app's well-formedness checks. */
const listRiffChunks = (bytes: Uint8Array) => {
  if (bytes.length < 12 || fourCc(bytes, 0) !== "RIFF" || fourCc(bytes, 8) !== "WEBP") return null;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: { type: string; size: number; flags?: string[] }[] = [];
  let offset = 12;

  while (offset + 8 <= bytes.length) {
    const type = fourCc(bytes, offset);
    const size = view.getUint32(offset + 4, true);
    const flagByte = bytes[offset + 8] ?? 0;

    chunks.push({
      type,
      size,
      ...(type === "VP8X" && {
        flags: VP8X_FLAGS.filter(([bit]) => (flagByte & bit) !== 0).map(([, name]) => name)
      })
    });
    offset += 8 + size + (size % 2);
  }

  return chunks;
};

const toWebp = async (
  images: ImagesBinding,
  bytes: Uint8Array<ArrayBuffer>,
  { edge, quality }: { edge: number; quality: number }
) => {
  const result = await images
    .input(bytesToStream(bytes))
    .transform({ width: edge, height: edge, fit: "scale-down" })
    .output({ format: "image/webp", quality, anim: false });

  return new Uint8Array(await result.response().arrayBuffer());
};

const numberParam = (url: URL, name: string, fallback: number) =>
  Number(url.searchParams.get(name) ?? fallback);

const info: Handler = async (request, env) => {
  const bytes = await readBytes(request);

  try {
    return json({ ok: true, inputBytes: bytes.length, info: await env.IMAGES.info(bytesToStream(bytes)) });
  } catch (error) {
    return json({ ok: false, inputBytes: bytes.length, error: describeError(error) });
  }
};

const webp: Handler = async (request, env, url) => {
  const bytes = await readBytes(request);
  const quality = numberParam(url, "quality", 80);
  const edge = numberParam(url, "edge", 1600);

  try {
    const output = await toWebp(env.IMAGES, bytes, { edge, quality });

    if (url.searchParams.has("download")) {
      return new Response(output, { headers: { "Content-Type": "image/webp" } });
    }

    return json({
      ok: true,
      quality,
      edge,
      inputBytes: bytes.length,
      outputBytes: output.length,
      identicalToInput: sameBytes(bytes, output),
      chunks: listRiffChunks(output),
      outputInfo: await env.IMAGES.info(bytesToStream(output)).catch(describeError)
    });
  } catch (error) {
    return json({ ok: false, inputBytes: bytes.length, error: describeError(error) });
  }
};

const SIZE_TRIALS = [
  { edge: 1600, quality: 70 },
  { edge: 1600, quality: 75 },
  { edge: 1600, quality: 80 },
  { edge: 1600, quality: 85 },
  { edge: 640, quality: 75 }
];

const sizes: Handler = async (request, env) => {
  const bytes = await readBytes(request);
  const trials = [];

  for (const trial of SIZE_TRIALS) {
    const output = await toWebp(env.IMAGES, bytes, trial).catch(describeError);

    trials.push({ ...trial, bytes: output instanceof Uint8Array ? output.length : output });
  }

  return json({ inputBytes: bytes.length, trials });
};

const upload: Handler = async (request, env) => {
  try {
    const id = await storePhotoUpload(env, request, { stoneId: 1, eventId: null });

    return json({ ok: true, id });
  } catch (error) {
    if (error instanceof PhotoRefusedError) {
      return json({ ok: false, code: error.code, message: error.message }, error.status);
    }

    return json({ ok: false, error: describeError(error) }, 500);
  }
};

const randomBytes = (length: number) => {
  const bytes = new Uint8Array(length);

  for (let offset = 0; offset < length; offset += 65536) {
    crypto.getRandomValues(bytes.subarray(offset, Math.min(offset + 65536, length)));
  }

  return bytes;
};

const readKey = (url: URL) => url.searchParams.get("key") ?? "";

const kvRoundtrip: Handler = async (request, env) => {
  const key = `poc:roundtrip:${Date.now()}`;
  const bytes = randomBytes(300_000);

  await env.PHOTOS.put(key, bytes);

  const back = new Uint8Array((await env.PHOTOS.get(key, "arrayBuffer")) ?? new ArrayBuffer(0));

  return json({
    key,
    colo: colo(request),
    written: { bytes: bytes.length, sha256: await sha256Hex(bytes) },
    readBack: { bytes: back.length, sha256: await sha256Hex(back) },
    byteIdentical: sameBytes(bytes, back)
  });
};

const kvGet: Handler = async (request, env, url) => {
  const cacheTtl = url.searchParams.get("cacheTtl");
  const value = await env.PHOTOS.get(readKey(url), {
    type: "arrayBuffer",
    ...(cacheTtl && { cacheTtl: Number(cacheTtl) })
  });
  const bytes = value ? new Uint8Array(value) : null;

  return json({
    key: readKey(url),
    colo: colo(request),
    at: new Date().toISOString(),
    found: bytes !== null,
    bytes: bytes?.length ?? null,
    sha256: bytes ? await sha256Hex(bytes) : null,
    text: bytes && bytes.length <= 64 ? new TextDecoder().decode(bytes) : null
  });
};

const readText = async (photos: KVNamespace, key: string, cacheTtl?: number) =>
  photos.get(key, { type: "text", ...(cacheTtl && { cacheTtl }) });

const kvMiss: Handler = async (request, env) => {
  const key = `poc:miss:${Date.now()}`;
  const before = await readText(env.PHOTOS, key);

  await env.PHOTOS.put(key, "written");

  return json({
    key,
    colo: colo(request),
    beforeWrite: before,
    afterWriteSameRequest: await readText(env.PHOTOS, key)
  });
};

const kvTtl: Handler = async (request, env) => {
  const key = `poc:ttl:${Date.now()}`;

  await env.PHOTOS.put(key, "v1");

  const first = await readText(env.PHOTOS, key, 60);

  await env.PHOTOS.put(key, "v2");

  return json({
    key,
    colo: colo(request),
    firstReadWithCacheTtl60: first,
    afterOverwriteWithCacheTtl60: await readText(env.PHOTOS, key, 60),
    afterOverwriteWithoutCacheTtl: await readText(env.PHOTOS, key)
  });
};

const d1Seed: Handler = async (_request, env) => {
  const now = Math.floor(Date.now() / 1000);

  await env.DB.prepare(
    "INSERT OR IGNORE INTO stones (id, lore, created_at, updated_at) VALUES (1, '', ?1, ?1)"
  )
    .bind(now)
    .run();

  return json({ ok: true });
};

const LIMITER_SQL = `INSERT INTO rate_limits (bucket, window_start, expires_at, count)
  VALUES (?1, ?2, ?3, ?5)
  ON CONFLICT (bucket, window_start) DO UPDATE SET count = count + ?5 WHERE count + ?5 <= ?4
  RETURNING count`;

const d1Limiter: Handler = async (_request, env, url) => {
  const limit = numberParam(url, "limit", 10);
  const calls = numberParam(url, "calls", 20);
  const bucket = `poc:${Date.now()}`;
  const start = Math.floor(Date.now() / 1000);
  const attempts = await Promise.all(
    Array.from({ length: calls }, () =>
      env.DB.prepare(LIMITER_SQL).bind(bucket, start, start + 3600, limit, 1).all<{ count: number }>()
    )
  );
  const stored = await env.DB.prepare("SELECT count FROM rate_limits WHERE bucket = ?")
    .bind(bucket)
    .first<{ count: number }>();

  return json({
    limit,
    calls,
    allowed: attempts.filter(({ results }) => results.length > 0).length,
    refused: attempts.filter(({ results }) => results.length === 0).length,
    storedCount: stored?.count ?? null,
    rowsWrittenPerCall: attempts.map(({ meta }) => meta.rows_written),
    rowsReadPerCall: attempts.map(({ meta }) => meta.rows_read)
  });
};

type Check = { name: string; run: (db: D1Database) => Promise<unknown> };

const now = () => Math.floor(Date.now() / 1000);

const insertStone = (db: D1Database, fields: { name: string; visibility?: string; traits?: string }) =>
  db
    .prepare(
      "INSERT INTO stones (name, traits, visibility, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?4)"
    )
    .bind(fields.name, fields.traits ?? "[]", fields.visibility ?? "draft", now());

const expectFailure = async (attempt: () => Promise<unknown>) => {
  try {
    await attempt();

    return { refused: false };
  } catch (error) {
    return { refused: true, error: describeError(error).message };
  }
};

const CHECKS: Check[] = [
  {
    name: "foreign keys enforced (expect refused)",
    run: (db) =>
      expectFailure(() =>
        db
          .prepare(
            "INSERT INTO events (stone_id, type, source, status, occurred_at, created_at) VALUES (999999, 'note', 'admin', 'approved', ?1, ?1)"
          )
          .bind(now())
          .run()
      )
  },
  {
    name: "json_valid check on traits (expect refused)",
    run: (db) => expectFailure(() => insertStone(db, { name: "poc-json", traits: "not json" }).run())
  },
  {
    name: "db.batch() rolls back when a later statement fails (expect rolledBack true)",
    run: async (db) => {
      const outcome = await expectFailure(() =>
        db.batch([
          insertStone(db, { name: "poc-rollback" }),
          insertStone(db, { name: "poc-rollback-bad", traits: "not json" })
        ])
      );
      const left = await db
        .prepare("SELECT COUNT(*) AS total FROM stones WHERE name = 'poc-rollback'")
        .first<{ total: number }>();

      return { ...outcome, rowsLeft: left?.total, rolledBack: outcome.refused && left?.total === 0 };
    }
  },
  {
    name: "public_stones view hides drafts (expect only the published one)",
    run: async (db) => {
      await db.batch([
        insertStone(db, { name: "poc-view-published", visibility: "published" }),
        insertStone(db, { name: "poc-view-draft" })
      ]);

      const { results } = await db
        .prepare("SELECT name FROM public_stones WHERE name LIKE 'poc-view-%'")
        .all<{ name: string }>();

      await db.prepare("DELETE FROM stones WHERE name LIKE 'poc-view-%'").run();

      return results.map(({ name }) => name);
    }
  },
  {
    name: "AUTOINCREMENT ids are not reused after a delete (expect secondId > firstId)",
    run: async (db) => {
      const first = await insertStone(db, { name: "poc-auto-1" }).run();

      await db.prepare("DELETE FROM stones WHERE name = 'poc-auto-1'").run();

      const second = await insertStone(db, { name: "poc-auto-2" }).run();

      await db.prepare("DELETE FROM stones WHERE name = 'poc-auto-2'").run();

      return {
        firstId: first.meta.last_row_id,
        secondId: second.meta.last_row_id,
        notReused: second.meta.last_row_id > first.meta.last_row_id
      };
    }
  },
  {
    name: "sqlite_sequence is readable",
    run: async (db) => (await db.prepare("SELECT name, seq FROM sqlite_sequence").all()).results
  }
];

const d1Checks: Handler = async (_request, env) => {
  const results = [];

  for (const { name, run } of CHECKS) {
    results.push({ name, result: await run(env.DB).catch((error) => ({ failed: describeError(error) })) });
  }

  return json(results);
};

const rateLimit: Handler = async (request, env, url) => {
  if (!env.LIMITER) return json({ available: false });

  const calls = numberParam(url, "calls", 20);
  const outcomes = [];

  for (let call = 0; call < calls; call += 1) {
    outcomes.push((await env.LIMITER.limit({ key: "poc" })).success);
  }

  return json({
    available: true,
    colo: colo(request),
    calls,
    allowed: outcomes.filter(Boolean).length,
    refused: outcomes.filter((success) => !success).length
  });
};

const whoami: Handler = async (request) =>
  json({ colo: colo(request), country: (request.cf as { country?: string } | undefined)?.country });

const ROUTES: Record<string, Handler> = {
  "GET /whoami": whoami,
  "POST /info": info,
  "POST /webp": webp,
  "POST /sizes": sizes,
  "POST /upload": upload,
  "GET /kv/roundtrip": kvRoundtrip,
  "GET /kv/get": kvGet,
  "GET /kv/miss": kvMiss,
  "GET /kv/ttl": kvTtl,
  "GET /d1/seed": d1Seed,
  "GET /d1/limiter": d1Limiter,
  "GET /d1/checks": d1Checks,
  "GET /ratelimit": rateLimit
};

export default {
  async fetch(request: Request, env: PocEnv) {
    const url = new URL(request.url);
    const token = request.headers.get("x-poc-token") ?? url.searchParams.get("token");

    if (!env.POC_TOKEN || token !== env.POC_TOKEN) return json({ error: "forbidden" }, 403);

    const handler = ROUTES[`${request.method} ${url.pathname}`];

    if (!handler) return json({ error: "not found", routes: Object.keys(ROUTES) }, 404);

    try {
      return await handler(request, env, url);
    } catch (error) {
      return json({ error: describeError(error) }, 500);
    }
  }
};
