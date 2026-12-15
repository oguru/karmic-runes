/**
 * How a find submission ended. `refused` means the server answered, so a retry needs a new
 * idempotency key; `unreachable` means it may never have arrived, so the same key is retried.
 */
export type SubmitFindResult =
  | { type: "sent" }
  | { type: "refused"; message: string }
  | { type: "unreachable"; message: string };
