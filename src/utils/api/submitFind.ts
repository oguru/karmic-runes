import { FIND_FIELDS, IDEMPOTENCY_HEADER, TURNSTILE_TOKEN_HEADER } from "@/constants/finds";
import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { UPLOAD_FILE_NAME } from "@/constants/uploads";
import { type FindFields } from "@/models/finds/FindFields";
import { type SubmitFindResult } from "@/models/finds/SubmitFindResult";

type SubmitFindOptions = {
  stoneId: number;
  photo: Blob;
  fields: FindFields;
  idempotencyKey: string;
  turnstileToken: string;
  onProgress: (fraction: number) => void;
};

const FALLBACK_REFUSAL = "That did not work. Please try again.";

const buildForm = (photo: Blob, { place, outcome, leftPlace, comment }: FindFields) => {
  const form = new FormData();

  form.append(FIND_FIELDS.photo, photo, UPLOAD_FILE_NAME);
  form.append(FIND_FIELDS.place, place.trim());
  form.append(FIND_FIELDS.outcome, outcome);

  if (outcome === "moved" && leftPlace.trim()) form.append(FIND_FIELDS.leftPlace, leftPlace.trim());
  if (comment.trim()) form.append(FIND_FIELDS.comment, comment.trim());

  return form;
};

const hasMessage = (value: unknown): value is { message: string } =>
  typeof value === "object" &&
  value !== null &&
  "message" in value &&
  typeof value.message === "string";

const readRefusal = (responseText: string) => {
  try {
    const body: unknown = JSON.parse(responseText);

    return hasMessage(body) ? body.message : FALLBACK_REFUSAL;
  } catch {
    return FALLBACK_REFUSAL;
  }
};

/**
 * Sends a find to the Worker as multipart form data, reporting how much of it has uploaded. It
 * uses `XMLHttpRequest` because `fetch` cannot report upload progress.
 */
export const submitFind = ({
  stoneId,
  photo,
  fields,
  idempotencyKey,
  turnstileToken,
  onProgress
}: SubmitFindOptions) =>
  new Promise<SubmitFindResult>((resolve) => {
    const request = new XMLHttpRequest();

    request.open("POST", `/api/stones/${stoneId}/finds`);
    request.setRequestHeader(TURNSTILE_TOKEN_HEADER, turnstileToken);
    request.setRequestHeader(IDEMPOTENCY_HEADER, idempotencyKey);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () =>
      resolve(
        request.status >= 200 && request.status < 300
          ? { type: "sent" }
          : { type: "refused", message: readRefusal(request.responseText) }
      );
    request.onerror = () => resolve({ type: "unreachable", message: NETWORK_FAILURE_MESSAGE });
    request.send(buildForm(photo, fields));
  });
