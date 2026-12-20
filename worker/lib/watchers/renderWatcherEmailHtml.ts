import { SITE_NAME } from "@/constants/site";

import { escapeHtml } from "../escapeHtml";
import { emailTheme as theme } from "./emailTheme";
import { type WatcherEmailContent } from "./WatcherEmailContent";

const CARD_WIDTH = 560;
const PORTRAIT_DISPLAY_WIDTH = 220;
const PREHEADER_PADDING = "&#847;&zwnj;&nbsp;".repeat(40);

const css = (declarations: Record<string, string | number>) =>
  Object.entries(declarations)
    .map(([property, value]) => `${property}:${value}`)
    .join(";");

const styles = {
  page: css({ margin: 0, padding: 0, background: theme.paperDeep }),
  preheader: css({
    display: "none",
    "max-height": 0,
    overflow: "hidden",
    opacity: 0,
    "mso-hide": "all"
  }),
  outer: css({ padding: `${theme.size6} ${theme.size3}` }),
  wordmark: css({
    padding: `0 0 ${theme.size4}`,
    color: theme.inkSoft,
    "font-family": theme.fontDisplay,
    "font-size": theme.textLg,
    "letter-spacing": "0.02em"
  }),
  card: css({
    background: theme.paperBright,
    border: `1px solid ${theme.line}`,
    "border-radius": theme.radius2
  }),
  hero: css({
    padding: `${theme.size6} ${theme.size5}`,
    background: theme.night,
    "border-radius": `${theme.radius2} ${theme.radius2} 0 0`,
    "text-align": "center"
  }),
  portrait: css({
    display: "block",
    width: `${PORTRAIT_DISPLAY_WIDTH}px`,
    "max-width": "100%",
    height: "auto",
    margin: `0 auto ${theme.size5}`,
    border: `3px solid ${theme.lanternSoft}`,
    "border-radius": theme.radius2
  }),
  runeLabel: css({
    padding: `0 0 ${theme.size3}`,
    color: theme.lanternSoft,
    "font-family": theme.fontHand,
    "font-size": theme.textLg
  }),
  title: css({
    margin: 0,
    color: theme.paper,
    "font-family": theme.fontDisplay,
    "font-size": theme.textXl,
    "font-weight": 600,
    "line-height": theme.leadingTight
  }),
  tagline: css({
    padding: `${theme.size3} 0 0`,
    color: theme.paperDeep,
    "font-family": theme.fontDisplay,
    "font-size": theme.textBase,
    "font-style": "italic",
    "line-height": theme.leadingBody
  }),
  body: css({
    padding: `${theme.size6} ${theme.size5} ${theme.size5}`,
    color: theme.ink,
    "font-family": theme.fontUi,
    "font-size": theme.textBase,
    "line-height": theme.leadingBody
  }),
  headline: css({
    margin: `0 0 ${theme.size3}`,
    "font-family": theme.fontDisplay,
    "font-size": theme.textXl,
    "font-weight": 600,
    "line-height": theme.leadingTight
  }),
  paragraph: css({ margin: `0 0 ${theme.size4}` }),
  place: css({
    margin: `0 0 ${theme.size5}`,
    padding: `${theme.size3} ${theme.size4}`,
    background: theme.paperDeep,
    "border-left": `6px solid ${theme.berry}`,
    "border-radius": theme.radius1
  }),
  placeLabel: css({
    display: "block",
    color: theme.berry,
    "font-size": theme.textXs,
    "font-weight": 700,
    "letter-spacing": theme.trackingLabel,
    "text-transform": "uppercase"
  }),
  placeName: css({
    display: "block",
    "font-family": theme.fontDisplay,
    "font-size": theme.textLg,
    "font-weight": 600
  }),
  button: css({
    display: "inline-block",
    padding: `${theme.size3} ${theme.size5}`,
    "border-radius": theme.radiusPill,
    background: theme.lantern,
    color: theme.ink,
    "font-family": theme.fontUi,
    "font-size": theme.textBase,
    "font-weight": 700,
    "text-decoration": "none"
  }),
  rule: css({ margin: 0, border: 0, "border-top": `3px dotted ${theme.line}` }),
  footer: css({
    padding: `${theme.size4} ${theme.size5} ${theme.size5}`,
    color: theme.inkSoft,
    "font-family": theme.fontUi,
    "font-size": theme.textSm,
    "line-height": theme.leadingBody
  }),
  footerLink: css({ color: theme.inkSoft, "text-decoration": "underline" })
};

const portraitHtml = (portrait: WatcherEmailContent["portrait"]) =>
  portrait
    ? `<img src="${escapeHtml(portrait.url)}" width="${PORTRAIT_DISPLAY_WIDTH}" alt="${escapeHtml(portrait.alt)}" style="${styles.portrait}">`
    : "";

const placeHtml = (place: string | null) =>
  place
    ? `<p style="${styles.place}"><span style="${styles.placeLabel}">Found at</span><span style="${styles.placeName}">${escapeHtml(place)}</span></p>`
    : "";

/**
 * The HTML of the email that tells a watcher their rune has been found: a night-sky panel with the
 * rune's portrait, the place it turned up and a button to its page, on the site's paper. It is laid
 * out in tables with every style inline, because email apps support little else, and everything
 * from a visitor goes through `escapeHtml`. The text version carries the same words.
 */
export const renderWatcherEmailHtml = ({
  title,
  runeLabel,
  tagline,
  place,
  portrait,
  runeUrl,
  stopUrl,
  preheader
}: WatcherEmailContent) => `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
</head>
<body style="${styles.page}">
<div style="${styles.preheader}">${escapeHtml(preheader)}${PREHEADER_PADDING}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${styles.page}">
<tr><td align="center" style="${styles.outer}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:${CARD_WIDTH}px">
<tr><td align="center" style="${styles.wordmark}">&#10022; ${escapeHtml(SITE_NAME)}</td></tr>
<tr><td style="${styles.card}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" style="${styles.hero}">
${portraitHtml(portrait)}
${runeLabel ? `<div style="${styles.runeLabel}">${escapeHtml(runeLabel)}</div>` : ""}
<h1 style="${styles.title}">${escapeHtml(title)}</h1>
${tagline ? `<div style="${styles.tagline}">${escapeHtml(tagline)}</div>` : ""}
</td></tr>
<tr><td style="${styles.body}">
<h2 style="${styles.headline}">Someone has found it!</h2>
<p style="${styles.paragraph}">A new chapter has just been added to its journey.</p>
${placeHtml(place)}
<p style="${styles.paragraph}">Take a look at it, and follow the rest of the trail.</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${theme.lantern}" style="border-radius:${theme.radiusPill}"><a href="${escapeHtml(runeUrl)}" style="${styles.button}">See its journey</a></td></tr></table>
</td></tr>
<tr><td style="padding:0 ${theme.size5}"><hr style="${styles.rule}"></td></tr>
<tr><td style="${styles.footer}">
You are getting this because you asked to hear whenever ${escapeHtml(title)} is found.
<a href="${escapeHtml(stopUrl)}" style="${styles.footerLink}">Stop these emails</a> at any time.
</td></tr>
</table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;
