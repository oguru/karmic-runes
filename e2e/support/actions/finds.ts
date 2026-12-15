import { type APIRequestContext, expect } from "@playwright/test";

import { FIND_FIELDS, IDEMPOTENCY_HEADER } from "@/constants/finds";
import { TURNSTILE_TOKEN_HEADER } from "@/constants/turnstile";
import { createRandomToken } from "@/utils/crypto/randomToken";

import { type Seeding } from "../seeding/seeding";
import { findUploadFile } from "../uploadFiles";

export type FindAttempt = {
  status: number;
  code: string | undefined;
  retryAfter: string | undefined;
  verification: string | null;
  runeNumber: number;
  place: string;
};

type FindOptions = { verification?: string | null; place?: string };

const VERIFICATION_BYTES = 16;
const FIND_PHOTO = findUploadFile("a photograph with its location embedded");
const DEFAULT_FIND_PLACE = "Hunter's Wood";
const FIND_OUTCOME = "left_in_place";

/**
 * Sends a find the way the find form does. Cloudflare's test secret accepts any token, so a
 * fresh random one stands for a verification the finder passed; `null` sends none.
 */
export const submitFind = async (
  request: APIRequestContext,
  runeNumber: number,
  {
    verification = createRandomToken(VERIFICATION_BYTES),
    place = DEFAULT_FIND_PLACE
  }: FindOptions = {}
): Promise<FindAttempt> => {
  const response = await request.post(`/api/stones/${runeNumber}/finds`, {
    headers: {
      [IDEMPOTENCY_HEADER]: crypto.randomUUID(),
      ...(verification && { [TURNSTILE_TOKEN_HEADER]: verification })
    },
    multipart: {
      [FIND_FIELDS.photo]: FIND_PHOTO,
      [FIND_FIELDS.place]: place,
      [FIND_FIELDS.outcome]: FIND_OUTCOME
    }
  });
  const body: { code?: string } = await response.json().catch(() => ({}));

  return {
    status: response.status(),
    code: body.code,
    retryAfter: response.headers()["retry-after"],
    verification,
    runeNumber,
    place
  };
};

export const expectFindAccepted = ({ status }: FindAttempt) => {
  expect(status).toBe(201);
};

export const expectFindRefusedAsPaused = ({ status, code }: FindAttempt) => {
  expect({ status, code }).toEqual({ status: 503, code: "paused" });
};

export const expectFindRefusedAsNotTakingFinds = ({ status, code }: FindAttempt) => {
  expect({ status, code }).toEqual({ status: 404, code: "not_taking_finds" });
};

export const expectFindRefusedAsLimitReached = ({ status, code }: FindAttempt) => {
  expect({ status, code }).toEqual({ status: 429, code: "limit_reached" });
};

export const expectFindRefusedAsNotVerified = ({ status, code }: FindAttempt) => {
  expect({ status, code }).toEqual({ status: 403, code: "verification_failed" });
};

/**
 * Pending finds are counted where they are stored: the admin queue pages through them and shows
 * no total.
 */
export const expectPendingFinds = (seeding: Seeding, runeNumber: number, count: number) => {
  expect(seeding.countPendingFinds(runeNumber)).toBe(count);
};

export const expectToldWhenToTryAgain = ({ retryAfter }: FindAttempt) => {
  expect(Number(retryAfter)).toBeGreaterThan(0);
};
