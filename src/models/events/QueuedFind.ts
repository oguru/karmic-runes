import { type PublicEvent } from "@/models/events/PublicEvent";

export type QueuedFind = PublicEvent & {
  stoneId: number;
  stoneNumber: number;
  stoneName: string | null;
};
