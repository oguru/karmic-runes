import { type Context, Hono } from "hono";

import { SITE_NAME } from "@/constants/site";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { encodeEventCursor } from "../lib/eventCursor";
import { EVENTS_PAGE_SIZE, STONES_PAGE_SIZE, toApiPage } from "../lib/paging";
import { getPublicStone, listPublicEvents, listPublishedStones } from "../lib/publicQueries";
import { renderShell } from "../lib/shell";

type PageContext = Context<{ Bindings: Env }>;

const HOME_DESCRIPTION =
  "Hand-painted stones released into the world. Find one, share its story, leave it for the next person.";
const ABOUT_DESCRIPTION = "What Karmic Runes is, how to take part and what we keep.";
const FIND_DESCRIPTION = "Tell us where you found this rune and what you did with it.";
const ADMIN_DESCRIPTION = "Admin area for the curator of Karmic Runes.";

export const renderNotFound = (context: PageContext) =>
  renderShell(context, {
    status: 404,
    path: new URL(context.req.url).pathname,
    title: `Not found | ${SITE_NAME}`,
    description: "This page has wandered off.",
    imageId: null,
    data: { type: "notFound" }
  });

const renderStone = async (context: PageContext, runeNumber: number) => {
  const stone = await getPublicStone(context.env.DB, runeNumber);

  if (!stone) return renderNotFound(context);

  const events = await listPublicEvents(context.env.DB, runeNumber, {
    before: null,
    limit: EVENTS_PAGE_SIZE
  });
  const title = `${stone.name ?? `Rune No. ${stone.id}`} | ${SITE_NAME}`;

  return renderShell(context, {
    status: 200,
    path: `/${stone.id}`,
    title,
    description: stone.tagline ?? stone.whereabouts,
    imageId: stone.portraits[0]?.id ?? null,
    data: { type: "stone", stone, events: toApiPage(events, encodeEventCursor) }
  });
};

const renderFind = async (context: PageContext, runeNumber: number) => {
  const stone = await getPublicStone(context.env.DB, runeNumber);

  if (!stone) return renderNotFound(context);

  return renderShell(context, {
    status: 200,
    path: `/${stone.id}/found`,
    title: `Found ${stone.name ?? `Rune No. ${stone.id}`} | ${SITE_NAME}`,
    description: FIND_DESCRIPTION,
    imageId: null,
    data: { type: "find", stone },
    noindex: true
  });
};

const runePage =
  (suffix: string, render: (context: PageContext, runeNumber: number) => Promise<Response>) =>
  (context: PageContext) => {
    const raw = context.req.param("id") ?? "";
    const runeNumber = parseRuneNumber(raw);

    if (runeNumber === null) return renderNotFound(context);
    if (String(runeNumber) !== raw || new URL(context.req.url).pathname.endsWith("/")) {
      return context.redirect(`/${runeNumber}${suffix}`, 301);
    }

    return render(context, runeNumber);
  };

export const pages = new Hono<{ Bindings: Env }>({ strict: false });

pages.get("/", async (context) => {
  const stones = await listPublishedStones(context.env.DB, {
    before: null,
    limit: STONES_PAGE_SIZE
  });

  return renderShell(context, {
    status: 200,
    path: "/",
    title: SITE_NAME,
    description: HOME_DESCRIPTION,
    imageId: null,
    data: { type: "home", stones: toApiPage(stones, String) }
  });
});

pages.get("/about", (context) =>
  renderShell(context, {
    status: 200,
    path: "/about",
    title: `About | ${SITE_NAME}`,
    description: ABOUT_DESCRIPTION,
    imageId: null,
    data: null
  })
);

pages.get("/admin/*", (context) =>
  renderShell(context, {
    status: 200,
    path: new URL(context.req.url).pathname,
    title: `Admin | ${SITE_NAME}`,
    description: ADMIN_DESCRIPTION,
    imageId: null,
    data: null,
    noindex: true
  })
);

pages.get("/:id{[0-9]+}", runePage("", renderStone));
pages.get("/:id{[0-9]+}/found", runePage("/found", renderFind));
