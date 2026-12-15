import { expect, type Locator, type Page } from "@playwright/test";

import { JOURNEY_HEADING, NOT_FOUND_HEADING, PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { type Trait } from "@/models/stones/Trait";

import { type ChapterFields } from "../seeding/seeding";
import { toEventType } from "../toEventType";

type RunePageFields = { name: string; tagline: string; lore: string };

const TRAVEL_TITLE = /^(Released|Found|Moved)(?: (?:at|to) (.+))?$/;
const NOTE_TITLE = "A note from the curator";

export const goToRune = async (page: Page, runeNumber: number) => {
  await page.goto(`/${runeNumber}`);

  return new URL(page.url()).pathname;
};

export const expectRunePageShows = async (page: Page, { name, tagline, lore }: RunePageFields) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.getByText(tagline, { exact: true })).toBeVisible();
  await expect(page.getByText(lore, { exact: true })).toBeVisible();
};

export const expectRuneTraits = async (page: Page, expected: Trait[]) => {
  const properties = page.getByRole("region", { name: PROPERTIES_HEADING });

  await expect
    .poll(async () => {
      const labels = await properties.getByRole("term").allTextContents();
      const values = await properties.getByRole("definition").allTextContents();

      return labels.map((label, index) => ({ label, value: values[index] }));
    })
    .toEqual(expect.arrayContaining(expected));
};

const readChapter = async (chapter: Locator): Promise<Required<ChapterFields>> => {
  const title = (await chapter.getByRole("heading").textContent()) ?? "";
  const comment = chapter.getByRole("blockquote");
  const commentText = (await comment.count()) > 0 ? await comment.textContent() : null;

  if (title === NOTE_TITLE) return { type: "note", place: "", comment: commentText ?? "" };

  const [, verb = "", place = ""] = TRAVEL_TITLE.exec(title) ?? [];

  return { type: toEventType(verb.toLowerCase()), place, comment: commentText ?? "" };
};

const readJourneyChapters = async (page: Page) => {
  const chapters = await page
    .getByRole("region", { name: JOURNEY_HEADING })
    .getByRole("listitem")
    .all();

  return Promise.all(chapters.map(readChapter));
};

export const expectJourneyChapters = async (page: Page, expected: ChapterFields[]) => {
  await expect.poll(() => readJourneyChapters(page)).toEqual(expect.arrayContaining(expected));
};

export const expectJourneyExcludes = async (page: Page, excluded: ChapterFields[]) => {
  await expect(page.getByRole("region", { name: JOURNEY_HEADING })).toBeVisible();

  const chapters = await readJourneyChapters(page);

  for (const chapter of excluded) expect(chapters).not.toContainEqual(chapter);
};

export const expectRuneNotFound = async (page: Page) => {
  await expect(page.getByRole("heading", { level: 1, name: NOT_FOUND_HEADING })).toBeVisible();
};

export const expectNotDisclosed = async (page: Page, text: string, address: string) => {
  await expect(page.getByText(text)).toHaveCount(0);

  const served = await page.request.get(address);

  expect(await served.text()).not.toContain(text);
};
