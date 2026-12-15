import { MAX_REQUEST_BYTES, PHOTO_FIELD } from "@/constants/uploads";

import { PhotoRefusedError } from "./photoErrors";

const MULTIPART_TYPE = "multipart/form-data";

/**
 * Reads the body while counting, so the cap holds even when `Content-Length` is missing or lies.
 */
const readCappedBody = async (request: Request): Promise<Uint8Array<ArrayBuffer>> => {
  if (Number(request.headers.get("Content-Length")) > MAX_REQUEST_BYTES) {
    throw new PhotoRefusedError("payload_too_large");
  }

  if (!request.body) throw new PhotoRefusedError("missing_photo");

  const stream: ReadableStream<Uint8Array> = request.body;
  const chunks: Uint8Array[] = [];
  let received = 0;

  for await (const chunk of stream) {
    received += chunk.length;

    if (received > MAX_REQUEST_BYTES) throw new PhotoRefusedError("payload_too_large");

    chunks.push(chunk);
  }

  const body = new Uint8Array(received);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.length;
  }

  return body;
};

/**
 * The parts of a multipart upload. The whole request is capped while it streams in, so a body
 * that is too large is refused before it is parsed.
 */
export const readUploadForm = async (request: Request): Promise<FormData> => {
  const contentType = request.headers.get("Content-Type") ?? "";

  if (!contentType.startsWith(MULTIPART_TYPE)) throw new PhotoRefusedError("missing_photo");

  const body = await readCappedBody(request);
  const form = await new Response(body, { headers: { "Content-Type": contentType } })
    .formData()
    .catch(() => null);

  if (!form) throw new PhotoRefusedError("missing_photo");

  return form;
};

/**
 * The bytes of the `photo` part. Whether they really are a photograph is decided later by
 * `inspectPhoto`.
 */
export const readPhotoPart = async (form: FormData): Promise<Uint8Array<ArrayBuffer>> => {
  const photo = form.get(PHOTO_FIELD);

  if (!(photo instanceof File)) throw new PhotoRefusedError("missing_photo");

  return new Uint8Array(await photo.arrayBuffer());
};

export const readPhotoUpload = async (request: Request): Promise<Uint8Array<ArrayBuffer>> =>
  readPhotoPart(await readUploadForm(request));
