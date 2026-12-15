import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

export type AdminStoneSummary = PublicStoneSummary & { visibility: StoneVisibility };
