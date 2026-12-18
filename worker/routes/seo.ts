import { Hono } from "hono";

import { CONTACT_PATH, SUPPORT_PATH } from "@/constants/site";

import { MAX_PAGE_SIZE } from "../lib/paging";
import { listPublishedStones } from "../lib/publicQueries";

const ROBOTS_DISALLOWED = ["/admin", "/api/", "/auth/"];

const listPublishedRuneNumbers = async (db: D1Database) => {
  const runeNumbers: number[] = [];
  let before: number | null = null;

  do {
    const page = await listPublishedStones(db, { before, limit: MAX_PAGE_SIZE });

    runeNumbers.push(...page.items.map(({ id }) => id));
    before = page.next;
  } while (before !== null);

  return runeNumbers;
};

export const seo = new Hono<{ Bindings: Env }>();

seo.get("/robots.txt", (context) =>
  context.text(
    [
      "User-agent: *",
      ...ROBOTS_DISALLOWED.map((path) => `Disallow: ${path}`),
      `Sitemap: ${context.env.PUBLIC_ORIGIN}/sitemap.xml`
    ].join("\n")
  )
);

seo.get("/sitemap.xml", async (context) => {
  const origin = context.env.PUBLIC_ORIGIN;
  const paths = [
    "/",
    "/about",
    `/${SUPPORT_PATH}`,
    `/${CONTACT_PATH}`,
    ...(await listPublishedRuneNumbers(context.env.DB)).map((id) => `/${id}`)
  ];
  const entries = paths.map((path) => `<url><loc>${origin}${path === "/" ? "" : path}</loc></url>`);

  return context.body(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`,
    200,
    { "Content-Type": "application/xml; charset=utf-8" }
  );
});
