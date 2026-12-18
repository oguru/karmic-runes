import { createHash } from "node:crypto";
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

import { LOCAL_DIR, ORIGINALS_DIR, PORTRAITS_SQL, VARIANT_FILE } from "./lib/seedFiles.mjs";

const ID_BYTES = 16;

/** The sizes the Worker stores, as in `IMAGE_VARIANT_SPECS` (`src/constants/uploads.ts`). */
const VARIANT_SPECS = {
  large: { longEdge: 1600, quality: 80 },
  thumb: { longEdge: 640, quality: 75 }
};

/**
 * Each portrait is cut square around its gem, as the admin's photo picker does before an upload,
 * with enough margin that the pebble frames' rounded corners never clip it. `crop` is in pixels of
 * the original; `stoneId` is the sample rune whose portrait it replaces.
 */
const PORTRAITS = [
  {
    stoneId: 1,
    original: "1.webp",
    alt: "A cushion-cut opal held between two fingers, flashing orange, green and blue",
    crop: { left: 24, top: 124, size: 1200 }
  },
  {
    stoneId: 2,
    original: "2.jpg",
    alt: "A polished slab of labradorite flashing electric blue and gold in the sun",
    crop: { left: 0, top: 295, size: 2675 }
  },
  {
    stoneId: 3,
    original: "3.jpg",
    alt: "A teardrop-shaped tourmaline, black at its tip and deep ember red below",
    crop: { left: 0, top: 0, size: 638 }
  }
];

const buildVariant = async (square, { longEdge, quality }) =>
  sharp(square)
    .resize({ width: longEdge, height: longEdge, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

/**
 * The id comes from the photograph's own bytes. Photographs are served as immutable per id, so a
 * rebuilt photograph under an old id would never replace the copy a browser already holds.
 */
const buildPortrait = async ({ stoneId, original, alt, crop: { left, top, size } }) => {
  const square = await sharp(join(ORIGINALS_DIR, original))
    .rotate()
    .extract({ left, top, width: size, height: size })
    .toBuffer();
  const large = await buildVariant(square, VARIANT_SPECS.large);
  const thumb = await buildVariant(square, VARIANT_SPECS.thumb);
  const digest = createHash("sha256").update(large.data).digest();
  const id = digest.subarray(0, ID_BYTES).toString("base64url");

  writeFileSync(join(LOCAL_DIR, `${id}.large.webp`), large.data);
  writeFileSync(join(LOCAL_DIR, `${id}.thumb.webp`), thumb.data);

  console.log(`Rune ${stoneId}: ${id} (${large.info.width} x ${large.info.height})`);

  return [
    `UPDATE images SET id = '${id}', alt = '${alt.replaceAll("'", "''")}',`,
    `width = ${large.info.width}, height = ${large.info.height},`,
    `large_bytes = ${large.data.length}, thumb_bytes = ${thumb.data.length},`,
    `sha256 = '${digest.toString("hex")}'`,
    `WHERE stone_id = ${stoneId} AND role = 'portrait';`
  ].join(" ");
};

for (const fileName of readdirSync(LOCAL_DIR).filter((name) => VARIANT_FILE.test(name))) {
  rmSync(join(LOCAL_DIR, fileName));
}

const statements = [];

for (const portrait of PORTRAITS) statements.push(await buildPortrait(portrait));

writeFileSync(PORTRAITS_SQL, `${statements.join("\n")}\n`);
console.log("Run npm run db:seed to use them.");
