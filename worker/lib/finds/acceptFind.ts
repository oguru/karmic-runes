import { IDEMPOTENCY_HEADER, TURNSTILE_TOKEN_HEADER } from "@/constants/finds";
import { MAX_REQUEST_BYTES, TRANSFORMATIONS_PER_PHOTO } from "@/constants/uploads";
import { sha256Hex } from "@/utils/crypto/sha256Hex";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { isFlagSet } from "../isFlagSet";
import { nowInSeconds } from "../nowInSeconds";
import { prepareFinaliseImage, reserveImage } from "../photos/imageRecords";
import { inspectPhoto } from "../photos/inspectPhoto";
import { PhotoRefusedError } from "../photos/photoErrors";
import { putPhoto } from "../photos/photoStorage";
import { readPhotoPart, readUploadForm } from "../photos/readPhotoUpload";
import { transcodePhoto } from "../photos/transcodePhoto";
import { getPublicVisibility } from "../publicQueries";
import { assertRoomForFind } from "./assertRoomForFind";
import { holdsLink, IDEMPOTENCY_KEY_PATTERN, parseFindInput } from "./findInput";
import { type FindStatus, prepareFinaliseFind, reserveFind } from "./findRecords";
import { FindRefusedError } from "./findRefusals";
import { dayWindow, hourWindow, monthWindow, takeFromBucket } from "./rateLimiter";
import { readNetwork } from "./readNetwork";
import { type FindSettings, readSettings } from "./readSettings";
import { verifyTurnstile } from "./verifyTurnstile";

export type AcceptedFind =
  { type: "recorded"; stoneId: number; status: FindStatus } | { type: "repeated" };

const readRequestHeaders = (request: Request) => {
  const idempotencyKey = request.headers.get(IDEMPOTENCY_HEADER) ?? "";
  const token = request.headers.get(TURNSTILE_TOKEN_HEADER)?.trim();

  if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) throw new FindRefusedError("invalid_request");

  if (Number(request.headers.get("Content-Length")) > MAX_REQUEST_BYTES) {
    throw new PhotoRefusedError("payload_too_large");
  }

  if (!token) throw new FindRefusedError("verification_failed");

  return { idempotencyKey, token };
};

const readOpenSettings = async (db: D1Database): Promise<FindSettings> => {
  const settings = await readSettings(db);

  if (!settings?.submissions_enabled) throw new FindRefusedError("paused");

  return settings;
};

const assertTakingFinds = async (db: D1Database, stoneId: number) => {
  const visibility = await getPublicVisibility(db, stoneId);

  if (visibility === null) throw new FindRefusedError("not_found");

  if (visibility === "archived") throw new FindRefusedError("not_taking_finds");
};

const takeFindLimits = async (
  db: D1Database,
  settings: FindSettings,
  { stoneId, networkHash, now }: { stoneId: number; networkHash: string; now: number }
) => {
  const limits = [
    { bucket: `ip:${networkHash}:hour`, window: hourWindow(now), limit: settings.limit_ip_hour },
    { bucket: `ip:${networkHash}:day`, window: dayWindow(now), limit: settings.limit_ip_day },
    { bucket: `stone:${stoneId}:day`, window: dayWindow(now), limit: settings.limit_stone_day },
    { bucket: "global:day", window: dayWindow(now), limit: settings.limit_global_day }
  ];

  for (const limit of limits) {
    if (!(await takeFromBucket(db, limit))) {
      throw new FindRefusedError("limit_reached", limit.window.end - now);
    }
  }
};

/**
 * Runs a submitted find through the gates in `docs/architecture/abuse-and-moderation.md`, cheapest
 * first and with no database write before a valid Turnstile token, then through the photo
 * pipeline, and leaves it `pending` (or `approved` when the admin has chosen to publish first and
 * no text carries a link). Throws `FindRefusedError` or `PhotoRefusedError` when refused.
 */
export const acceptFind = async (
  env: Env,
  request: Request,
  stoneParam: string
): Promise<AcceptedFind> => {
  if (isFlagSet(env.SUBMISSIONS_DISABLED)) throw new FindRefusedError("paused");

  const stoneId = parseRuneNumber(stoneParam);

  if (stoneId === null) throw new FindRefusedError("not_found");

  const { idempotencyKey, token } = readRequestHeaders(request);
  const network = await readNetwork(request, env.IP_HASH_SECRET);

  await verifyTurnstile(env, { token, ip: network.address, action: "find" });

  const settings = await readOpenSettings(env.DB);

  await assertTakingFinds(env.DB, stoneId);

  const now = nowInSeconds();
  const tokenGuard = {
    bucket: `ts:${await sha256Hex(token)}`,
    window: dayWindow(now),
    limit: 1
  };

  if (!(await takeFromBucket(env.DB, tokenGuard)))
    throw new FindRefusedError("verification_failed");

  await takeFindLimits(env.DB, settings, { stoneId, networkHash: network.hash, now });
  await assertRoomForFind(env.DB, settings);

  const form = await readUploadForm(request);
  const input = parseFindInput(form);
  const photo = await readPhotoPart(form);

  await inspectPhoto(env.IMAGES, photo);

  const reservation = await reserveFind(env.DB, {
    stoneId,
    submissionId: idempotencyKey,
    ipHash: network.hash,
    input
  });

  if (reservation.type === "repeated") {
    if (reservation.processing) throw new FindRefusedError("in_progress");

    return { type: "repeated" };
  }

  const imageId = await reserveImage(env.DB, { stoneId, eventId: reservation.id });
  const hasBudget = await takeFromBucket(env.DB, {
    bucket: "transformations:month",
    window: monthWindow(now),
    limit: settings.limit_transformations_month,
    cost: TRANSFORMATIONS_PER_PHOTO
  });

  if (!hasBudget) throw new FindRefusedError("capacity");

  const { variants, width, height, sha256 } = await transcodePhoto(env.IMAGES, photo);
  const status: FindStatus =
    settings.moderation_mode === "auto" && !holdsLink(input) ? "approved" : "pending";

  await putPhoto(env.PHOTOS, imageId, variants);
  await env.DB.batch([
    prepareFinaliseImage(env.DB, {
      id: imageId,
      status,
      width,
      height,
      largeBytes: variants.large.length,
      thumbBytes: variants.thumb.length,
      sha256
    }),
    prepareFinaliseFind(env.DB, reservation.id, status)
  ]);

  return { type: "recorded", stoneId, status };
};
