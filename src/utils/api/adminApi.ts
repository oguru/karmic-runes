import { CSRF_HEADER } from "@/constants/auth";

type SendOptions = { method: "POST" | "PUT" | "DELETE"; csrfToken: string; body?: unknown };

const FALLBACK_FAILURE = "That did not work. Please try again.";

const FAILURE_MESSAGES: Record<string, string> = {
  not_ready: "This rune is not ready to be published yet.",
  invalid_transition: "That change is not allowed for this rune.",
  number_taken: "A published rune already has that number. Choose another.",
  invalid_request: "Check the fields and try again.",
  not_found: "That no longer exists. Reload the page.",
  mail_not_configured: "Sending is not set up yet: the Resend key is missing.",
  mail_limit_reached: "The sending limit has been reached. Try again later.",
  mail_not_sent: "The email could not be sent. Please try again."
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const encodeBody = (body: unknown): { headers: Record<string, string>; payload?: BodyInit } => {
  if (body === undefined) return { headers: {} };
  if (body instanceof FormData) return { headers: {}, payload: body };

  return { headers: { "Content-Type": "application/json" }, payload: JSON.stringify(body) };
};

/**
 * Sends a change to the admin API with the session's CSRF token. A body that is not form data is
 * sent as JSON.
 */
export const sendAdmin = (path: string, { method, csrfToken, body }: SendOptions) => {
  const { headers, payload } = encodeBody(body);

  return fetch(path, { method, headers: { ...headers, [CSRF_HEADER]: csrfToken }, body: payload });
};

/**
 * A sentence for the admin explaining why the API refused a change: the server's own message when
 * it wrote one for people (photographs), otherwise one chosen from its error code.
 */
export const readAdminFailure = async (response: Response): Promise<string> => {
  const body: unknown = await response.json().catch(() => null);

  if (!isRecord(body)) return FALLBACK_FAILURE;
  if (typeof body.message === "string") return body.message;

  return (typeof body.error === "string" && FAILURE_MESSAGES[body.error]) || FALLBACK_FAILURE;
};
