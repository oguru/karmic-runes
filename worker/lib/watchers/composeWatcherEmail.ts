import { CONTACT_EMAIL, SITE_NAME, UNSUBSCRIBE_PATH } from "@/constants/site";
import { UNSUBSCRIBE_API_PATH } from "@/constants/watchers";
import { type PublicStone } from "@/models/stones/PublicStone";
import { isDefaultPhotoView } from "@/utils/photos/photoView";
import { getImageUrl } from "@/utils/view/images";
import { formatRuneNumber, getStoneTitle } from "@/utils/view/stones";

import { type OutgoingMail } from "../mail/sendMail";
import { renderWatcherEmailHtml } from "./renderWatcherEmailHtml";
import { type WatcherEmailContent } from "./WatcherEmailContent";
import { type Watcher } from "./watcherRecords";

type WatcherEmailInput = {
  stone: Pick<PublicStone, "id" | "name" | "tagline" | "portraits">;
  place: string | null;
  watcher: Watcher;
  origin: string;
};

/**
 * The portrait as the email shows it, or none when the admin has turned or zoomed it for the
 * site: the email cannot repeat that framing, so it leaves the photograph out rather than show
 * it sideways.
 */
const toEmailPortrait = (
  { portraits, name, id }: WatcherEmailInput["stone"],
  origin: string
): WatcherEmailContent["portrait"] => {
  const [portrait] = portraits;

  if (!portrait || !isDefaultPhotoView(portrait.view)) return null;

  return {
    url: `${origin}${getImageUrl(portrait.id, "thumb")}`,
    alt: portrait.alt ?? `A portrait of ${getStoneTitle({ id, name })}`
  };
};

const toText = ({ title, runeLabel, place, runeUrl, stopUrl }: WatcherEmailContent) =>
  [
    `${title}${runeLabel ? ` (${runeLabel})` : ""} has been found!`,
    "",
    place ? `Someone has just found it at: ${place}` : "Someone has just found it.",
    "",
    `See its journey: ${runeUrl}`,
    "",
    "--",
    `You are getting this because you asked to hear whenever ${title} is found.`,
    `Stop these emails at any time: ${stopUrl}`,
    `Questions? Reply to this email or write to ${CONTACT_EMAIL}.`
  ].join("\n");

/**
 * The email that tells one watcher their rune has been found: from the site's own address, in
 * plain text and HTML, with an unsubscribe link in the body and the `List-Unsubscribe` headers
 * that give mail apps their own "Unsubscribe" button (one click, with no page to visit).
 */
export const composeWatcherEmail = ({
  stone,
  place,
  watcher,
  origin
}: WatcherEmailInput): OutgoingMail => {
  const title = getStoneTitle(stone);
  const content: WatcherEmailContent = {
    title,
    runeLabel: stone.name ? formatRuneNumber(stone.id) : null,
    tagline: stone.tagline,
    place,
    portrait: toEmailPortrait(stone, origin),
    runeUrl: `${origin}/${stone.id}`,
    stopUrl: `${origin}/${UNSUBSCRIBE_PATH}/${watcher.token}`,
    preheader: `Someone has found ${title}${place ? ` at ${place}` : ""}.`
  };

  return {
    to: watcher.email,
    subject: `${SITE_NAME}: ${title} has been found`,
    body: toText(content),
    html: renderWatcherEmailHtml(content),
    headers: {
      "List-Unsubscribe": `<${origin}${UNSUBSCRIBE_API_PATH}/${watcher.token}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
    }
  };
};
