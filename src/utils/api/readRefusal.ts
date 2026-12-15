const FALLBACK_REFUSAL = "That did not work. Please try again.";

const hasMessage = (value: unknown): value is { message: string } =>
  typeof value === "object" &&
  value !== null &&
  "message" in value &&
  typeof value.message === "string";

/**
 * The sentence the public API wrote for a refused request (`{ code, message }`), or a general one
 * when the body is not that.
 */
export const readRefusal = (responseText: string) => {
  try {
    const body: unknown = JSON.parse(responseText);

    return hasMessage(body) ? body.message : FALLBACK_REFUSAL;
  } catch {
    return FALLBACK_REFUSAL;
  }
};
