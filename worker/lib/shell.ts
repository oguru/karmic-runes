import { type Context } from "hono";

import { BOOT_ELEMENT_ID } from "@/constants/boot";
import { DEFAULT_SHARE_IMAGE_PATH, SITE_NAME } from "@/constants/site";
import { TURNSTILE_SITE_KEY_META } from "@/constants/turnstile";
import { type BootData } from "@/models/api/BootData";
import { type BootPayload } from "@/models/api/BootPayload";

import { escapeHtml } from "./escapeHtml";

export type ShellPage = {
  status: 200 | 404;
  path: string;
  title: string;
  description: string;
  imageId: string | null;
  data: BootData | null;
  noindex?: boolean;
};

const serialiseBoot = (payload: BootPayload) =>
  JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

const metaTag = (attribute: "name" | "property", key: string, content: string) =>
  `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;

const metaTags = (
  { status, path, title, description, imageId, noindex }: ShellPage,
  origin: string
) => {
  if (status === 404 || noindex) return metaTag("name", "robots", "noindex");

  const url = path === "/" ? origin : `${origin}${path}`;
  const imageUrl = imageId ? `${origin}/images/${imageId}` : `${origin}${DEFAULT_SHARE_IMAGE_PATH}`;

  return [
    metaTag("name", "description", description),
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    metaTag("property", "og:type", "website"),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", url),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("property", "og:image", imageUrl)
  ].join("");
};

const siteKeyTag = (siteKey: string | undefined) =>
  siteKey ? metaTag("name", TURNSTILE_SITE_KEY_META, siteKey) : "";

const bootScript = ({ path, data }: ShellPage) =>
  data
    ? `<script id="${BOOT_ELEMENT_ID}" type="application/json">${serialiseBoot({ path, data })}</script>`
    : "";

/**
 * The built HTML shell with this page's title, Open Graph tags and data filled in, so a first
 * visit (usually a typed address or a shared link) renders without a second request. `<` is escaped in the data so it
 * can never close its script element.
 */
export const renderShell = async (context: Context<{ Bindings: Env }>, page: ShellPage) => {
  const shell = await context.env.ASSETS.fetch(new URL("/", context.req.url));
  const rewritten = new HTMLRewriter()
    .on("title", { element: (element) => void element.setInnerContent(page.title) })
    .on("head", {
      element: (element) =>
        void element.append(
          metaTags(page, context.env.PUBLIC_ORIGIN) + siteKeyTag(context.env.TURNSTILE_SITE_KEY),
          { html: true }
        )
    })
    .on("body", { element: (element) => void element.prepend(bootScript(page), { html: true }) })
    .transform(shell);

  return new Response(rewritten.body, {
    status: page.status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }
  });
};
