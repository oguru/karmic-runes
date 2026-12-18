/**
 * The Email Sending error code (such as `E_RECIPIENT_PLAN_RESTRICTED`) from a failed send, or
 * `unknown`. Only the code is ever logged, never an address or any of the message.
 */
export const readEmailErrorCode = (error: unknown): string =>
  error instanceof Error && "code" in error ? String(error.code) : "unknown";
