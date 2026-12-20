import { CistercianSigil } from "./labels/CistercianSigil";
import { CurrentLabel } from "./labels/CurrentLabel";
import { Impression } from "./labels/Impression";
import { IndexTitle } from "./labels/IndexTitle";
import { MarginNote } from "./labels/MarginNote";
import { MaskingTape } from "./labels/MaskingTape";
import { PaintedPebble } from "./labels/PaintedPebble";
import { PreviousHeroTag, PreviousLabel } from "./labels/PreviousLabels";
import { RimInscription } from "./labels/RimInscription";
import { RubberStamp } from "./labels/RubberStamp";
import { StringTag } from "./labels/StringTag";
import { TuckedScrap } from "./labels/TuckedScrap";
import { WatercolourWash } from "./labels/WatercolourWash";
import { type NumberConcept } from "./NumberConcept";

export const REFERENCE_CONCEPTS: NumberConcept[] = [
  {
    id: "previous",
    name: "Previous",
    summary: "The paper tag you preferred, and the seal it replaced on a rune's page.",
    rationale:
      "In the grid the number was a scrap of paper written by hand and laid over the corner of the photograph. That is the quality to keep: it reads as a thing someone made, and it takes its colour from the same paper as the card around it.",
    watchFor:
      "It is still a rectangle placed over a pebble, so it never quite belongs to the photograph, and the page and the hero each show the number differently.",
    gridSpace: "var(--size-3)",
    Label: PreviousLabel,
    HeroTag: PreviousHeroTag
  },
  {
    id: "current",
    name: "Wax seal",
    summary:
      "The previous live design, shared by the grid, a rune's page and the hero until the masking tape replaced it.",
    rationale:
      "One component everywhere, which fixed the inconsistency, and a seal is an honest way of saying 'this one is numbered'.",
    watchFor:
      "A lumpy outer edge around concentric rings gives two competing geometries; the saturated, shadowed disc sits on top of the photograph like a sticker, and it is the same shape and angle on every stone.",
    Label: CurrentLabel
  }
];

export const NUMBER_CONCEPTS: NumberConcept[] = [
  {
    id: "tucked-scrap",
    name: "Tucked scrap",
    summary: "A torn page corner, slid under the photograph.",
    rationale:
      "The paper quality you liked, but physically explained: the scrap sits under the pebble, so the photograph's own shadow falls on it and the number belongs to the same pile of paper as the stone.",
    watchFor:
      "The scrap is the only part that is square; the tear and the tilt are what keep it from looking like a tag.",
    pick: {
      rank: 1,
      reason:
        "The closest answer to what you liked, with the flaw removed. It is still handwritten paper, but it no longer sits on top of the stone: it slides out from underneath, follows the pebble's curve and lies in its shadow, so it reads as a specimen label that was in the pile first. It is the only paper idea where the number feels placed rather than applied."
    },
    gridSpace: "var(--size-5)",
    Behind: TuckedScrap
  },
  {
    id: "masking-tape",
    name: "Masking tape",
    summary: "Tape across the corner, labelled in marker.",
    rationale:
      "Tape is how a photograph is actually held to a page, so the label has a reason to be there. It is translucent, so the stone shows through it, and the site already uses tape on its snapshot frames.",
    watchFor:
      "The number runs at an angle along the strip, which is livelier but a little harder to read at a glance.",
    Label: MaskingTape
  },
  {
    id: "string-tag",
    name: "String tag",
    summary: "A hang tag tied to the stone.",
    rationale:
      "The collector's way of numbering a specimen. The tag is printed rather than handwritten, which gives the page a second voice, and the loose twine says it has just been tied on.",
    watchFor:
      "The most detailed object here; at hero size it is a tiny tag, so the numeral has to stay large.",
    gridSpace: "var(--size-4)",
    Label: StringTag
  },
  {
    id: "rubber-stamp",
    name: "Rubber stamp",
    summary: "Inked into the page, a little crooked.",
    rationale:
      "A stamp is made with the same hands as the stones: it is imperfect on purpose. There is no container, only two rules and a numeral, and the ink is uneven where the rubber did not quite touch.",
    watchFor:
      "Ink needs paper to sit on, so on the night panels it becomes a lantern-coloured imprint instead of red.",
    Label: RubberStamp
  },
  {
    id: "margin-note",
    name: "Margin note",
    summary: "Written beside the stone, with a dotted line to it.",
    rationale:
      "No container at all. The number is handwriting in the margin, and a dotted leader (the same dots as the journey trail) points to the stone like a note on a naturalist's plate.",
    watchFor:
      "It lives outside the photograph, so every card needs a little extra room below the stone.",
    pick: {
      rank: 3,
      reason:
        "The one that feels most at home. It uses only what the site already owns (the hand font, the berry accent, the dotted line from the journey trail), has no container, takes nothing away from the photograph and gives every card a line of handwriting. It is also the smallest step from the previous design that still gets rid of the tag-on-a-photo feel."
    },
    gridSpace: "var(--size-6)",
    Label: MarginNote
  },
  {
    id: "watercolour-wash",
    name: "Watercolour wash",
    summary: "A soft stain of colour, the number written across it.",
    rationale:
      "The only concept with no hard edge anywhere. The wash has no geometry to compete with the pebble, and its colour changes from rune to rune the way a painter's palette would.",
    watchFor:
      "Pigment pools at the edge and thins in the middle, which looks lovely and costs a little contrast under the pen.",
    gridSpace: "var(--size-4)",
    Behind: WatercolourWash
  },
  {
    id: "painted-pebble",
    name: "Painted pebble",
    summary: "A small pebble of its own, the number painted on it.",
    rationale:
      "Runes are painted stones, so the number is too. A little companion pebble, a different colour for each rune, rests against the frame the way a real pebble would be set down beside a photograph.",
    watchFor:
      "A rounded shape with a number in it can read as a badge; the irregular outline, tilt and paint texture have to carry it.",
    gridSpace: "var(--size-4)",
    Label: PaintedPebble
  },
  {
    id: "impression",
    name: "Impression",
    summary: "Pressed into the page, as if the stone had left it.",
    rationale:
      "No ink, no object: the number is a deboss in the paper beneath the photograph, caught only by the light on its lip, and the stone's own shadow falls across it. It is the quietest way to be tactile.",
    watchFor:
      "Very low contrast by design; it will not shout, so it suits the number being a detail rather than a headline.",
    gridSpace: "var(--size-5)",
    Behind: Impression
  },
  {
    id: "rim-inscription",
    name: "Rim inscription",
    summary: "Lettered along the pebble's own edge.",
    rationale:
      "Instead of fighting the pebble's outline, the number follows it: small caps on an arc that is derived from that stone's own corner, between two hairlines, like the lettering round a coin or a map's cartouche.",
    watchFor:
      "The arc is different on every pebble shape, so it has to be calculated per stone, and hero stones need larger lettering.",
    pick: {
      rank: 2,
      reason:
        "The most integrated. There is no container and no new shape: the number is lettered along the stone's own edge, on an arc taken from that pebble's corner, so it removes the competing geometry instead of hiding it and adapts to every pebble shape. It is quiet and precise, in the same family as the serif titles, and it is the idea most likely to still look right in a year."
    },
    Label: RimInscription
  },
  {
    id: "cistercian-sigil",
    name: "Cistercian sigil",
    summary: "The number as a rune of its own.",
    rationale:
      "Monks wrote any number from 1 to 9999 as one stemmed mark, a bind-rune in effect. Every rune gets its own sigil, inked beside the stone, with the digits next to it so nobody has to decode anything.",
    watchFor:
      "It is the most decorative idea here, and only worth it if the story behind it is told somewhere.",
    gridSpace: "var(--size-6)",
    Label: CistercianSigil
  },
  {
    id: "index-line",
    name: "Index line",
    summary: "The number lives in the words, not on the photograph.",
    rationale:
      "Question the premise: does the number need to be on the photo at all? Here the title row becomes a catalogue entry, name then dotted leader then number, so the numbers line up down the right edge of every card.",
    watchFor:
      "Nothing on the photograph at all, which is the calmest option and the easiest to miss.",
    Title: IndexTitle
  }
];
