import { type PublicEvent } from "@/models/events/PublicEvent";

export type QueuedFind = PublicEvent & { stoneId: number; stoneName: string | null };
