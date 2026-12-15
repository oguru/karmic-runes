import { type APIRequestContext, expect, type Page } from "@playwright/test";

import {
  ADMIN_QUEUE_PAGE_PATH,
  APPROVE_FIND_LABEL,
  PUBLIC_IMAGES_PATH,
  REJECT_FIND_LABEL
} from "@/constants/admin";
import { SESSION_COOKIE_SENT_NAME } from "@/constants/auth";
import { QUEUE_HEADING } from "@/constants/pageHeadings";

import { E2E_HOST } from "../e2eEnvironment";
import { type AdminSession, type Seeding } from "../seeding/seeding";
import { type FindAttempt } from "./finds";

const DECISION_LABELS = { approve: APPROVE_FIND_LABEL, reject: REJECT_FIND_LABEL } as const;
const PHOTO_SIZE_PATHS = ["", "/thumb"];

export type FindDecisionType = keyof typeof DECISION_LABELS;

/**
 * Decides a find on the admin's queue screen. The admin's session is on the page only while the
 * admin works, so the visitor who opens the rune afterwards is anonymous.
 */
export const decideFind = async (
  page: Page,
  session: AdminSession | undefined,
  { runeNumber, place }: FindAttempt,
  decision: FindDecisionType
) => {
  if (!session) throw new Error("Nobody is signed in as the admin");

  const context = page.context();

  await context.addCookies([
    {
      name: SESSION_COOKIE_SENT_NAME,
      value: session.token,
      domain: E2E_HOST,
      path: "/",
      httpOnly: true,
      secure: true
    }
  ]);

  try {
    await page.goto(ADMIN_QUEUE_PAGE_PATH);
    await expect(page.getByRole("heading", { level: 1, name: QUEUE_HEADING })).toBeVisible();

    const find = page
      .getByRole("article")
      .filter({
        has: page.getByRole("heading", {
          level: 2,
          name: new RegExp(`^Rune No\\. ${runeNumber}\\b`)
        })
      })
      .filter({ hasText: place });

    await find.getByRole("button", { name: DECISION_LABELS[decision] }).click();
    await expect(find).toHaveCount(0);
  } finally {
    await context.clearCookies();
  }
};

/**
 * Asks for the find's photograph at its public addresses. The photograph's id is read from where
 * it is stored, because no public screen lists a find by who left it.
 */
export const expectFindPhotoServedToPublic = async (
  request: APIRequestContext,
  seeding: Seeding,
  { runeNumber, place }: FindAttempt,
  served: boolean
) => {
  const id = seeding.findPhotoId(runeNumber, place);

  for (const sizePath of PHOTO_SIZE_PATHS) {
    const response = await request.get(`${PUBLIC_IMAGES_PATH}/${id}${sizePath}`);

    expect(response.status()).toBe(served ? 200 : 404);
  }
};
