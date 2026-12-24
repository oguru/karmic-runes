# Photo uploads and serving

Client-side processing is **UX only**. The Worker treats every upload as hostile and never publishes bytes it has not re-encoded and verified. No original is stored ([ADR-0002](../adr/0002-no-originals-retained.md)). Keep your own originals of portraits; the site keeps only the processed WebP.

## Limits

The single source for upload constants (`src/constants/uploads.ts`).

| Constant | Value | Why |
|----|----|----|
| Photos per find | 1 | Keeps storage and moderation small |
| Photos per admin chapter | 6 | Admin convenience |
| Client: largest original accepted | 20 MB | Phone photos are 2 to 12 MB; stops absurd files before decoding |
| Client: HEIC pixel count, maximum | 50,000,000 (`CLIENT_MAX_HEIF_PIXELS`) | A WebAssembly decode holds the whole picture as 4 bytes a pixel, so this bounds memory (a 50 MP photo needs about 200 MB) |
| Client: accepted input | JPEG, PNG, WebP, HEIC (`PHOTO_FILE_ACCEPT`) | HEIC is turned into JPEG in the browser, so the server never sees it |
| Client: output long edge | 1,600 px, never upscaled | Enough for a 2x hero and a lightbox |
| Client: output | JPEG, quality 0.85 | `canvas.toBlob` JPEG is universal; typically 250 to 600 KB |
| Shorter edge, minimum | 320 px (client and server) | Rejects icons and tracking pixels |
| Server: long edge, maximum | 2,400 px | Headroom over the client's 1,600 |
| Server: pixel count, maximum | 6,000,000 | Bounds decode memory and time |
| Server: request body, maximum | 3.25 MiB, image part 3 MiB | Enforced while streaming, not only from `Content-Length` |
| Server: accepted input | JPEG, PNG, WebP (magic bytes) | Three decoders to trust, not ten |
| Stored large variant | Long edge 1,600 px, WebP quality 80 | Target 150 to 400 KB |
| Stored thumbnail | Long edge 640 px, WebP quality 75 | Target 20 to 60 KB |
| Stored output, maximum | 1 MiB per variant | Anything larger signals a fault |

Quality and size values are starting points tuned in POC-2 on real photographs.

## Client pipeline (UX only)

Built as `readPhoto` and `cropPhoto` (`src/utils/photos/`) and the `PhotoPicker` component (`PhotoChooser`, then `PhotoCropper`, then a confirm), used by the admin screens. The find form uses the same `PhotoChooser` and `PhotoCropper` parts directly; both keep the chosen photograph and its crop with `useChosenPhoto`. Step 7 (progress, idempotency key, Turnstile token) is `submitFind` (`src/utils/api/`) with `useFindSubmission` (`src/pages/Find/`); the field and header names are in `src/constants/finds.ts`.

1. Two buttons: **Take a photo** (`capture="environment"`) and **Choose a photo**. `accept` is `PHOTO_FILE_ACCEPT`: JPEG, PNG, WebP and HEIC. HEIC is listed because recent Android phones (a Samsung Galaxy S21 Ultra, after an update) shoot it by default, and Chrome, Samsung Internet and Firefox cannot decode it. Listing it means iOS no longer converts HEIC to JPEG on selection, which is fine as Safari decodes HEIC itself (to confirm on device in POC-9).
2. Read the whole chosen file into memory with `arrayBuffer()` before anything else touches it, then sniff the first bytes, not `file.type`: JPEG, PNG and WebP by magic bytes, and HEIC by its `ftyp` brand (`heic`, `heif`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`). Android's system and Google Photos pickers hand the browser a short-lived handle; reading `.size` or `.slice()` first, or handing the `File` to a worker, often makes the read fail.
3. Decode with `createImageBitmap` on an in-memory copy, falling back to an `<img>` decode. Orientation is applied, so rotated phone photos come out upright. A HEIC photograph that the browser cannot decode (everything but Safari) goes to `decodeHeif` instead: a module Web Worker (`heifWorker.ts`) runs the WebAssembly build of libheif from the `libheif-js` package on the same bytes, returns the pixels, and is terminated at once to free its memory. The decoder (about 1.5 MB, LGPL-3.0, served as its own hashed `.wasm` file) is fetched only when a HEIC photograph is chosen, so other visitors never download it. It needs a worker because Chrome refuses to compile large WebAssembly on the main thread. Pixels are decoded as sRGB without the photograph's colour profile, so a Display P3 photograph can look a little flatter. The result is then cropped and re-encoded to JPEG like any other photograph, so the server pipeline below is unchanged and its three-format allowlist stays.
4. Reject below 320 px, above 20 MB or (HEIC) above 50 MP with a plain-English message and a "choose another" action. Steps 1 to 4 are `readPhoto`, which keeps the decoded photograph open for step 5.
5. Show the photograph in a crop frame (`PhotoCropper`): drag to reposition, pinch or the Zoom slider to zoom, with sliders for moving without a pointer, and a **Rotate** button that turns the photograph a quarter turn clockwise (the crop starts again, and with no frame the crop's shape follows the turned photograph). The frame takes the photograph's own shape, kept between 4:5 and 5:4, except for a portrait, which is cropped to the proportions of the rune's frame shape (`PEBBLE_ASPECTS`: square, or 5:4 for the wide shape) with that shape (`stones.pebble`) drawn over it as an outline, the part outside it dimmed. Reframing a stored portrait measures against the shape it was stored in, so only the outline is used. Zoom stops where the kept part would have a shorter side under 320 px, so the result is always accepted. In the find form the frame is the preview and the crop is applied when the find is sent, so there is nothing to confirm; in the admin's `PhotoPicker` (chapter photographs) the frame has a **Use this photo** button beside **Choose another**, and nothing is uploaded until it is pressed, while a rune's portrait is only chosen and framed (`PhotoDraftPicker`) and is cropped and uploaded when the rune is saved or published (no original is kept, so the stored photograph cannot be cropped wider afterwards: reframe it, below, or replace it).
6. `cropPhoto` (when the find is sent, or the admin confirms) draws only the kept part from the full-resolution decode (turned if it was rotated) to a canvas, no longer than 1,600 px, and `toBlob("image/jpeg", 0.85)`. Re-encoding strips EXIF, including GPS, before anything leaves the phone. If the blob exceeds 2.5 MiB, it is re-encoded once at quality 0.7.
7. Send with `XMLHttpRequest` for upload progress, with an `Idempotency-Key` (a fresh UUID per attempt) and the Turnstile token in headers. On a network failure the same key is retried; after a server error a new key is used.
8. Plain Canvas is used instead of `browser-image-compression`: that package was last published in March 2023 and loads its worker from a CDN, which our CSP forbids. The HEIC worker is the one exception to "no workers": it is same-origin, so `default-src 'self'` allows it, and it and its `.wasm` are served from `/assets/*`, which static assets answer directly with no CSP header of their own, so `script-src` needs no `'wasm-unsafe-eval'` (checked against the production policy). If a CSP is ever added to `/assets/*`, it needs `'wasm-unsafe-eval'`.

### Reframing a stored photograph

**Adjust framing** in `PhotoManager` reopens the same `PhotoCropper` (`PhotoAdjuster`) on the stored large variant, to change rotation, zoom and position without replacing the photograph. Nothing is re-encoded or re-uploaded: a stored photograph is already two lossy passes in (the client JPEG, then the WebP), a third would only cost quality, and zooming in would need pixels that are no longer there. The result is saved as the photograph's framing (`view_*`, see [data-model](data-model.md#schema)) with `PUT /api/admin/images/:id/view`, and the page shows it with CSS. The crop converts to and from that framing in `src/utils/photos/cropGeometry.ts`. The reframe can only show what was stored, so zoom stops where the visible part would be under 320 px, and the crop cannot reach beyond the stored edges.

## Server pipeline (the security boundary)

Gate order and failure responses are in [abuse-and-moderation](abuse-and-moderation.md#submission-gates). After the gates pass:

1. **Stream the body** with a hard cap (3 MiB for the image). Over the cap stops reading and returns 413.
2. **Sniff magic bytes** for JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`) and WebP (`RIFF....WEBP`). Anything else, including SVG, GIF, HEIC, TIFF and AVIF, is 415.
3. **Reject animation** before decoding: WebP `ANIM`/`ANMF` chunks or the animation flag, PNG `acTL`.
4. **`IMAGES.info()`** (free) must report an allowed format, size within the limits and a matching `fileSize`.
5. **Reserve budget** in D1 for two transformations ([limiter](abuse-and-moderation.md#rate-limit-primitive)) before transforming.
6. **Transform twice** from the original bytes: large and thumbnail, `fit: "scale-down"`, `.output({ format: "image/webp", quality, anim: false })`. The service applies orientation and colour information before filtering metadata.
7. **Sanitise and verify** each output (below). A failure rejects the whole upload; nothing falls back to the original.
8. **Hash** the large variant (SHA-256 via Web Crypto).
9. **Write and finalise** as in [data-model](data-model.md#d1-and-kv-together).

```ts
const variant = async (env: Env, bytes: Uint8Array, { edge, quality }: VariantSpec) => {
  const result = await env.IMAGES.input(streamOf(bytes))
    .transform({ width: edge, height: edge, fit: "scale-down" })
    .output({ format: "image/webp", quality, anim: false });
  return sanitiseWebp(new Uint8Array(await result.response().arrayBuffer()));
};
```

Decoding and encoding happen in the Images service, so Worker CPU stays small (parse, sniff, scan, hash). POC-3 measures it against the 10 ms limit.

In `worker/lib/photos/`, `readPhotoUpload` and `inspectPhoto` cover steps 1 to 4 and `transcodePhoto` covers steps 6 to 8, so step 5 can sit between the two calls. `storePhotoUpload` runs the whole pipeline for the admin routes `POST /api/admin/stones/:id/images` (portraits) and `POST /api/admin/events/:id/images` (at most six per chapter). Finds go through `acceptFind` in `worker/lib/finds/`, which runs the gates, then `inspectPhoto`, reserves the chapter and photograph and the two transformations of the monthly budget, and only then calls `transcodePhoto`. Admin previews use `GET /api/admin/images/:id[/thumb]`, which also serves drafts and pending photographs.

### Refusals

A refused upload returns `{ code, message }`; the message is written for the person uploading and shown as it is.

| Code | Status | When |
|----|----|----|
| `payload_too_large` | 413 | Request over 3.25 MiB or image part over 3 MiB |
| `unsupported_type` | 415 | Not JPEG, PNG or WebP by magic bytes, or animated |
| `missing_photo` | 422 | Not multipart, or no `photo` part |
| `invalid_image` | 422 | The Images binding cannot read it, or disagrees with the magic bytes or size |
| `image_too_small` | 422 | Shorter edge under 320 px |
| `image_too_large` | 422 | Longer edge over 2,400 px or over 6,000,000 pixels |
| `processing_failed` | 500 | The binding failed, or an output failed the sanitiser or verifier |

### Metadata and dates

No metadata is read or kept, the capture date included. The client re-encode removes it before upload, a photograph's date is often not the find's date (a library photo, a screenshot, a camera with the wrong clock), and the find form has no date field, so a find is dated when it is submitted. If a "when did you find it" field is ever wanted, the client reads the date before it re-encodes and offers it as an editable default; the server still strips everything.

### WebP sanitiser

The binding cannot be told to drop metadata, and may return the source unchanged, so the Worker rewrites the RIFF container:

- Keep only `VP8 `, `VP8L`, `VP8X` and `ALPH` chunks; drop `EXIF`, `XMP `, `ICCP`, `C2PA` and anything unknown.
- Clear the ICC, EXIF, XMP and animation flags in `VP8X`; reject any `ANIM` or `ANMF`.
- Recompute the RIFF size; require every chunk to fit exactly inside the file.
- Verify the result: only allowed chunks remain, dimensions are within limits, `IMAGES.info()` still reports WebP.
- `ICCP` is dropped on the assumption that the service converts to sRGB. POC-2 checks a Display P3 photograph; if colours shift, a size-limited, header-checked profile is kept instead.

### If the binding falls short (POC-2 fallback ladder)

1. Binding unavailable on Free without a card: keep the client re-encode and add a server-side JPEG segment scrubber that copies only image segments and verifies dimensions; photographs stay pending-only.
2. CPU over budget: split work (hash lazily, simplify scanning) and re-measure.
3. Neither works: public photo uploads are switched off; finds become text-only and the admin attaches photographs.

## Serving

`GET /images/:id` (large) and `GET /images/:id/thumb`:

1. Validate the id format; unknown shapes are 404 without touching D1.
2. Look the id up in `public_images`. No row means 404, whatever KV holds.
3. Conditional request: the ETag is `"<id>-<variant>"` (content is immutable per id), so a matching `If-None-Match` returns 304 without reading KV.
4. Read KV (`cacheTtl` 3600), respond with the bytes.

| Header | Approved image | Not found or not approved |
|----|----|----|
| `Content-Type` | `image/webp` (fixed) | `application/json` error |
| `Cache-Control` | `public, max-age=3600` | `no-store` |
| `X-Content-Type-Options` | `nosniff` | `nosniff` |
| `Content-Security-Policy` | `default-src 'none'; sandbox` | same |
| `Cross-Origin-Resource-Policy` | `same-site` | same |

An hour balances Worker requests against takedowns: a hidden photograph is gone for new requests immediately and for browsers within an hour. Copies already downloaded cannot be recalled. Pending and rejected photographs are served only by `/api/admin/images/:id`, behind the admin session with `Cache-Control: private, no-store`. Admin previews may take about a minute to appear from another region because KV is eventually consistent; the UI retries.

## Deleting

Removing a photograph deletes `img:<id>:large` and `img:<id>:thumb`, then the row. KV allows 1,000 deletes a day, so purges run in batches of at most 400.
