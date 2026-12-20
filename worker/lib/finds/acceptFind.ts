import { IDEMPOTENCY_HEADER } from "@/constants/finds";
import { MAX_REQUEST_BYTES, TRANSFORMATIONS_PER_PHOTO } from "@/constants/uploads";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { isFlagSet } from "../isFlagSet";
import { nowInSeconds } from "../nowInSeconds";
import { prepareFinaliseImage, reserveImage } from "../photos/imageRecords";
import { inspectPhoto } from "../photos/inspectPhoto";
import { PhotoRefusedError } from "../photos/photoErrors";
import { putPhoto } from "../photos/photoStorage";
import { readPhotoPart, readUploadForm } from "../photos/readPhotoUpload";
import { transcodePhoto } from "../photos/transcodePhoto";
import { findPublicStoneByNumber } from "../publicQueries";
import { assertRoomForFind } from "./assertRoomForFind";
import { holdsLink, IDEMPOTENCY_KEY_PATTERN, parseFindInput } from "./findInput";
import { type FindStatus, prepareFinaliseFind, reserveFind } from "./findRecords";
import { FindRefusedError } from "./findRefusals";
import {
  dayWindow,
  FINDS_TODAY_BUCKET,
  hourWindow,
  monthWindow,
  takeFromBucket,
  TRANSFORMATIONS_BUCKET
} from "./rateLimiter";
import { readNetwork } from "./readNetwork";
import { type FindSettings, readSettings } from "./readSettings";
import { takeLimits } from "./takeLimits";
import { readTurnstileToken, spendTurnstileToken } from "./turnstileToken";
import { verifyTurnstile } from "./verifyTurnstile";

export type AcceptedFind =
  | { type: "recorded"; eventId: number; runeNumber: number; status: FindStatus }
  | { type: "repeated" };

const readRequestHeaders = (request: Request) => {
  const idempotencyKey = request.headers.get(IDEMPOTENCY_HEADER) ?? "";

  if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) throw new FindRefusedError("invalid_request");

  if (Number(request.headers.get("Content-Length")) > MAX_REQUEST_BYTES) {
    throw new PhotoRefusedError("payload_too_large");
  }

  return { idempotencyKey, token: readTurnstileToken(request) };
};

const readOpenSettings = async (db: D1Database): Promise<FindSettings> => {
  const settings = await readSettings(db);

  if (!settings?.submissions_enabled) throw new FindRefusedError("paused");

  return settings;
};

/**
 * The internal id of the rune with this number, once it is known to be taking finds.
 */
const findStoneTakingFinds = async (db: D1Database, runeNumber: number): Promise<number> => {
  const stone = await findPublicStoneByNumber(db, runeNumber);

  if (!stone) throw new FindRefusedError("not_found");

  if (stone.visibility === "archived") throw new FindRefusedError("not_taking_finds");

  return stone.id;
};

const takeFindLimits = async (
  db: D1Database,
  settings: FindSettings,
  { stoneId, networkHash, now }: { stoneId: number; networkHash: string; now: number }
) => {
  await takeLimits(
    db,
    [
      { bucket: `ip:${networkHash}:hour`, window: hourWindow(now), limit: settings.limit_ip_hour },
      { bucket: `ip:${networkHash}:day`, window: dayWindow(now), limit: settings.limit_ip_day },
      { bucket: `stone:${stoneId}:day`, window: dayWindow(now), limit: settings.limit_stone_day },
      { bucket: FINDS_TODAY_BUCKET, window: dayWindow(now), limit: settings.limit_global_day }
    ],
    { refusal: "limit_reached", now }
  );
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

  const runeNumber = parseRuneNumber(stoneParam);

  if (runeNumber === null) throw new FindRefusedError("not_found");

  const { idempotencyKey, token } = readRequestHeaders(request);
  const network = await readNetwork(request, env.IP_HASH_SECRET);

  await verifyTurnstile(env, { token, ip: network.address, action: "find" });

  const settings = await readOpenSettings(env.DB);

  const stoneId = await findStoneTakingFinds(env.DB, runeNumber);

  const now = nowInSeconds();

  await spendTurnstileToken(env.DB, token, now);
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
    bucket: TRANSFORMATIONS_BUCKET,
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

  return { type: "recorded", eventId: reservation.id, runeNumber, status };
};
