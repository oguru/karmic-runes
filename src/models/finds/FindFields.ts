import { type EventOutcome } from "@/models/events/EventOutcome";

export type FindFields = {
  place: string;
  outcome: EventOutcome;
  leftPlace: string;
  comment: string;
};
