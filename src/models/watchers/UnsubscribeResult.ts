import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

/**
 * How asking to stop a rune's emails ended. `unknown` means the link matched nothing, usually
 * because it has already been used, so there is nothing left to stop.
 */
export type UnsubscribeResult =
  | { type: "stopped"; rune: Pick<PublicStoneSummary, "id" | "name"> }
  | { type: "unknown" }
  | { type: "failed"; message: string };
