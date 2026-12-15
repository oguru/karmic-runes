import { type APIRequestContext, expect } from "@playwright/test";

import { CSRF_HEADER, SESSION_COOKIE_NAME } from "@/constants/auth";
import { readWebpChunks } from "@/utils/images/webpChunks";

import { E2E_ORIGIN } from "../e2eEnvironment";
import { type AdminSession } from "../seeding/seeding";
import { type UploadFile } from "../uploadFiles";

export type UploadOutcome = { status: number; code: string | undefined };

type PortraitList = { portraits: { id: string }[] };

const METADATA_CHUNK_TYPES = ["EXIF", "XMP ", "ICCP", "C2PA"];

export const uploadPortrait = async (
  request: APIRequestContext,
  session: AdminSession,
  runeNumber: number,
  file: UploadFile
): Promise<UploadOutcome> => {
  const response = await request.post(`/api/admin/stones/${runeNumber}/images`, {
    headers: {
      Cookie: `__Host-${SESSION_COOKIE_NAME}=${session.token}`,
      [CSRF_HEADER]: session.csrfToken,
      Origin: E2E_ORIGIN
    },
    multipart: { photo: file }
  });
  const body: { code?: string } = await response.json().catch(() => ({}));

  return { status: response.status(), code: body.code };
};

const listPortraitIds = async (request: APIRequestContext, runeNumber: number) => {
  const response = await request.get(`/api/stones/${runeNumber}`);
  const { portraits }: PortraitList = await response.json();

  return portraits.map(({ id }) => id);
};

const fetchPortraitSizes = async (request: APIRequestContext, runeNumber: number) => {
  const [id] = await listPortraitIds(request, runeNumber);

  expect(id, `rune ${runeNumber} has a portrait`).toBeDefined();

  return Promise.all(
    [`/images/${id}`, `/images/${id}/thumb`].map(async (address) => {
      const response = await request.get(address);

      expect(response.status()).toBe(200);

      return { contentType: response.headers()["content-type"], bytes: await response.body() };
    })
  );
};

export const expectPortraitSizesAreWebp = async (
  request: APIRequestContext,
  runeNumber: number
) => {
  for (const { contentType, bytes } of await fetchPortraitSizes(request, runeNumber)) {
    expect(contentType).toBe("image/webp");
    expect(readWebpChunks(new Uint8Array(bytes))).not.toBeNull();
  }
};

export const expectPortraitSizesCarryNoMetadata = async (
  request: APIRequestContext,
  runeNumber: number
) => {
  for (const { bytes } of await fetchPortraitSizes(request, runeNumber)) {
    const chunkTypes = readWebpChunks(new Uint8Array(bytes))?.map(({ type }) => type) ?? [];

    expect(chunkTypes.length).toBeGreaterThan(0);
    expect(chunkTypes.filter((type) => METADATA_CHUNK_TYPES.includes(type))).toEqual([]);
  }
};

export const expectUploadRefusedAsNotAPhotograph = ({ status, code }: UploadOutcome) => {
  expect({ status, code }).toEqual({ status: 415, code: "unsupported_type" });
};

export const expectNoPortrait = async (request: APIRequestContext, runeNumber: number) => {
  expect(await listPortraitIds(request, runeNumber)).toEqual([]);
};
