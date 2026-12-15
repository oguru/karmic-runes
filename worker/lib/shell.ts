import { type Context } from "hono";

import { BOOT_ELEMENT_ID } from "@/constants/boot";
import { SITE_NAME } from "@/constants/site";
import { type BootData } from "@/models/api/BootData";
import { type BootPayload } from "@/models/api/BootPayload";

export type ShellPage = {
  status: 200 | 404;
  path: string;
  title: string;
  description: string;
  imageId: string | null;
  data: BootData | null;
};

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

const serialiseBoot = (payload: BootPayload) =>
  JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

const metaTag = (attribute: "name" | "property", key: string, content: string) =>
  `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;

const metaTags = ({ status, path, title, description, imageId }: ShellPage, origin: string) => {
  if (status === 404) return metaTag("name", "robots", "noindex");

  const url = path === "/" ? origin : `${origin}${path}`;
  const imageUrl = imageId ? `${origin}/images/${imageId}` : null;

  return [
    metaTag("name", "description", description),
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    metaTag("property", "og:type", "website"),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", url),
    metaTag("name", "twitter:card", imageUrl ? "summary_large_image" : "summary"),
    ...(imageUrl ? [metaTag("property", "og:image", imageUrl)] : [])
  ].join("");
};

const bootScript = ({ path, data }: ShellPage) =>
  data
    ? `<script id="${BOOT_ELEMENT_ID}" type="application/json">${serialiseBoot({ path, data })}</script>`
    : "";

/**
 * The built HTML shell with this page's title, Open Graph tags and data filled in, so a first
 * visit (usually a QR scan) renders without a second request. `<` is escaped in the data so it
 * can never close its script element.
 */
export const renderShell = async (context: Context<{ Bindings: Env }>, page: ShellPage) => {
  const shell = await context.env.ASSETS.fetch(new URL("/", context.req.url));
  const rewritten = new HTMLRewriter()
    .on("title", { element: (element) => void element.setInnerContent(page.title) })
    .on("head", {
      element: (element) =>
        void element.append(metaTags(page, context.env.PUBLIC_ORIGIN), { html: true })
    })
    .on("body", { element: (element) => void element.prepend(bootScript(page), { html: true }) })
    .transform(shell);

  return new Response(rewritten.body, {
    status: page.status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }
  });
};
