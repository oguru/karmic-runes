import { type Context, Hono } from "hono";

import { DESIGN_CONTACT_PATH, DESIGN_NUMBERS_PATH } from "@/constants/design";
import {
  CONTACT_PATH,
  PRIVACY_PATH,
  SITE_NAME,
  SUPPORT_PATH,
  UNSUBSCRIBE_PATH
} from "@/constants/site";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { encodeEventCursor } from "../lib/eventCursor";
import { getHomeData } from "../lib/homeData";
import { EVENTS_PAGE_SIZE, toApiPage } from "../lib/paging";
import { getPublicStone, listPublicEvents } from "../lib/publicQueries";
import { renderShell } from "../lib/shell";

type PageContext = Context<{ Bindings: Env }>;

const HOME_DESCRIPTION =
  "Hand-painted stones released into the world. Find one, share its story, leave it for the next person.";
const ABOUT_DESCRIPTION = "What Karmic Runes is, how to take part and what we keep.";
const SUPPORT_DESCRIPTION =
  "Karmic Runes is made for the joy of it. If you would like to help pay for supplies, you can.";
const CONTACT_DESCRIPTION =
  "A question, a story about a stone, or just hello. Write to the person who paints and hides the runes.";
const FIND_DESCRIPTION = "Tell us where you found this rune and share a photograph.";
const PRIVACY_DESCRIPTION =
  "What Karmic Runes keeps about you, why, for how long and how to ask for it to be removed.";
const UNSUBSCRIBE_DESCRIPTION = "Stop the emails about a rune being found.";
const ADMIN_DESCRIPTION = "Admin area for the curator of Karmic Runes.";

export const renderNotFound = (context: PageContext) =>
  renderShell(context, {
    status: 404,
    path: new URL(context.req.url).pathname,
    title: `Not found | ${SITE_NAME}`,
    description: "This page has wandered off.",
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
    portrait: stone.portraits[0],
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

pages.get("/", async (context) =>
  renderShell(context, {
    status: 200,
    path: "/",
    title: SITE_NAME,
    description: HOME_DESCRIPTION,
    data: { type: "home", home: await getHomeData(context.env.DB) }
  })
);

pages.get("/about", (context) =>
  renderShell(context, {
    status: 200,
    path: "/about",
    title: `About | ${SITE_NAME}`,
    description: ABOUT_DESCRIPTION,
    data: null
  })
);

pages.get(`/${SUPPORT_PATH}`, (context) =>
  renderShell(context, {
    status: 200,
    path: `/${SUPPORT_PATH}`,
    title: `Support us | ${SITE_NAME}`,
    description: SUPPORT_DESCRIPTION,
    data: null
  })
);

pages.get(`/${CONTACT_PATH}`, (context) =>
  renderShell(context, {
    status: 200,
    path: `/${CONTACT_PATH}`,
    title: `Send me a little note | ${SITE_NAME}`,
    description: CONTACT_DESCRIPTION,
    data: null
  })
);

pages.get(`/${PRIVACY_PATH}`, (context) =>
  renderShell(context, {
    status: 200,
    path: `/${PRIVACY_PATH}`,
    title: `Privacy policy | ${SITE_NAME}`,
    description: PRIVACY_DESCRIPTION,
    data: null,
    noindex: true
  })
);

pages.get(`/${UNSUBSCRIBE_PATH}/:token`, (context) =>
  renderShell(context, {
    status: 200,
    path: new URL(context.req.url).pathname,
    title: `Stop these emails | ${SITE_NAME}`,
    description: UNSUBSCRIBE_DESCRIPTION,
    data: null,
    noindex: true
  })
);

pages.get("/admin/*", (context) =>
  renderShell(context, {
    status: 200,
    path: new URL(context.req.url).pathname,
    title: `Admin | ${SITE_NAME}`,
    description: ADMIN_DESCRIPTION,
    data: null,
    noindex: true
  })
);

if (import.meta.env.DEV) {
  pages.get(`/${DESIGN_NUMBERS_PATH}`, (context) =>
    renderShell(context, {
      status: 200,
      path: `/${DESIGN_NUMBERS_PATH}`,
      title: `Number labels | ${SITE_NAME}`,
      description: "Explorations of how a rune's number is shown.",
      data: null,
      noindex: true
    })
  );
  pages.get(`/${DESIGN_CONTACT_PATH}`, (context) =>
    renderShell(context, {
      status: 200,
      path: `/${DESIGN_CONTACT_PATH}`,
      title: `Contact page concepts | ${SITE_NAME}`,
      description: "Explorations of the contact page.",
      data: null,
      noindex: true
    })
  );
}

pages.get("/:id{[0-9]+}", runePage("", renderStone));
pages.get("/:id{[0-9]+}/found", runePage("/found", renderFind));
