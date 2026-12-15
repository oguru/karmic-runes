import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

/**
 * `id` is the internal key the admin screens use. `number` is the public number a rune gets when it
 * is first published, so it is null for a rune that never has been.
 */
export type AdminStoneSummary = PublicStoneSummary & {
  visibility: StoneVisibility;
  number: number | null;
};
