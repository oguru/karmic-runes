import tokensCss from "@/styles/tokens.css?raw";

const PIXELS_PER_REM = 16;
const HEX_COLOUR = /^#[0-9a-f]{3,8}$/i;
const LENGTH = /([\d.]+)(rem|px)/;
const UNRESOLVED = "inherit";

const readToken = (name: string) =>
  new RegExp(`--${name}:\\s*([^;]+);`).exec(tokensCss)?.[1]?.trim() ?? "";

const readColour = (name: string) => {
  const value = readToken(`colour-${name}`);

  return HEX_COLOUR.test(value) ? value : UNRESOLVED;
};

/** A length token in pixels. Email apps do not know `rem`, and a `clamp()` gives its smallest. */
const readPixels = (name: string) => {
  const [, amount, unit] = LENGTH.exec(readToken(name)) ?? [];

  if (!amount) return UNRESOLVED;

  return `${unit === "rem" ? Number(amount) * PIXELS_PER_REM : Number(amount)}px`;
};

/** A font stack with its quotes made single, so it can sit inside a `style="..."` attribute. */
const readFonts = (name: string) => readToken(name).replaceAll('"', "'") || UNRESOLVED;

/**
 * The look of the site's emails, read from `src/styles/tokens.css` so there is one place to change
 * it. Email apps ignore custom properties, so the values are written out in each style; any token
 * that cannot be read becomes `inherit` and the email still sends.
 */
export const emailTheme = {
  paper: readColour("paper"),
  paperDeep: readColour("paper-deep"),
  paperBright: readColour("paper-bright"),
  line: readColour("line"),
  ink: readColour("ink"),
  inkSoft: readColour("ink-soft"),
  night: readColour("night"),
  lantern: readColour("lantern"),
  lanternSoft: readColour("lantern-soft"),
  berry: readColour("berry"),
  fontDisplay: readFonts("font-display"),
  fontUi: readFonts("font-ui"),
  fontHand: readFonts("font-hand"),
  textXs: readPixels("text-xs"),
  textSm: readPixels("text-sm"),
  textBase: readPixels("text-base"),
  textLg: readPixels("text-lg"),
  textXl: readPixels("text-xl"),
  leadingBody: readToken("leading-body") || UNRESOLVED,
  leadingTight: readToken("leading-tight") || UNRESOLVED,
  trackingLabel: readToken("tracking-label") || UNRESOLVED,
  size3: readPixels("size-3"),
  size4: readPixels("size-4"),
  size5: readPixels("size-5"),
  size6: readPixels("size-6"),
  radius1: readPixels("radius-1"),
  radius2: readPixels("radius-2"),
  radiusPill: readPixels("radius-pill")
};
