import { CONTACT_EMAIL } from "@/constants/site";
import { SECONDS_PER_HOUR, SECONDS_PER_MINUTE } from "@/constants/time";

const FIND_REFUSALS = {
  not_found: { status: 404, message: "That rune could not be found." },
  not_taking_finds: {
    status: 404,
    message: "This rune has been retired and is not taking new finds."
  },
  invalid_request: {
    status: 400,
    message: "That find could not be understood. Please reload the page and try again."
  },
  invalid_find: {
    status: 422,
    message: "Please say where you found the rune and what you did, then try again."
  },
  invalid_find_email: {
    status: 422,
    message: "That email address does not look right. Please check it, or leave it blank."
  },
  verification_failed: {
    status: 403,
    message: "We could not check that you are a person. Please try again."
  },
  verification_unavailable: {
    status: 503,
    message: "The verification check is not available right now. Please try again in a few minutes."
  },
  paused: { status: 503, message: "Finds are paused for now. Please try again later." },
  limit_reached: { status: 429, message: "Too many finds have been sent for now." },
  backlog: {
    status: 503,
    message: "The curator has a lot of finds to check. Please try again soon."
  },
  full: {
    status: 503,
    message: "There is no room for more photographs right now. Please try again later."
  },
  capacity: {
    status: 503,
    message: "Photographs cannot be processed any more this month. Please try again next month."
  },
  in_progress: {
    status: 409,
    message: "That find is still being sent. Please wait a moment."
  },
  report_limit_reached: { status: 429, message: "Too many reports have been sent for now." },
  invalid_report: {
    status: 400,
    message: "That report could not be understood. Please reload the page and try again."
  },
  chapter_not_found: {
    status: 404,
    message: "That chapter could not be found. Please reload the page."
  },
  invalid_contact: {
    status: 422,
    message: "Please check your name, email address and message, then try again."
  },
  contact_limit_reached: { status: 429, message: "Too many notes have been sent for now." },
  contact_unavailable: {
    status: 503,
    message: `Your note could not be sent just now. Please try again in a little while, or write to ${CONTACT_EMAIL}.`
  }
} as const;

export type FindRefusalCode = keyof typeof FIND_REFUSALS;

const describeWait = (seconds: number) => {
  const hours = Math.ceil(seconds / SECONDS_PER_HOUR);

  if (seconds > SECONDS_PER_HOUR) return `${hours} hours`;

  const minutes = Math.ceil(seconds / SECONDS_PER_MINUTE);

  return minutes === 1 ? "a minute" : `${minutes} minutes`;
};

/**
 * A find or report the endpoint refuses. `status` and `message` are safe to send to the client as they are;
 * the response body is `{ code, message }`. A refusal that depends on time says when to try
 * again, in the message and as `retryAfterSeconds` for the `Retry-After` header.
 */
export class FindRefusedError extends Error {
  readonly code: FindRefusalCode;
  readonly status: (typeof FIND_REFUSALS)[FindRefusalCode]["status"];
  readonly retryAfterSeconds: number | null;

  constructor(code: FindRefusalCode, retryAfterSeconds: number | null = null) {
    super(
      retryAfterSeconds === null
        ? FIND_REFUSALS[code].message
        : `${FIND_REFUSALS[code].message} You can try again in about ${describeWait(retryAfterSeconds)}.`
    );
    this.code = code;
    this.status = FIND_REFUSALS[code].status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}
