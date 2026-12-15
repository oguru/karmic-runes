import { type EventOutcome } from "@/models/events/EventOutcome";
import { type EventType } from "@/models/events/EventType";
import { type PublicImage } from "@/models/stones/PublicImage";

export type PublicEvent = {
  id: number;
  type: EventType;
  occurredAt: number;
  place: string | null;
  outcome: EventOutcome | null;
  leftPlace: string | null;
  body: string | null;
  images: PublicImage[];
};
