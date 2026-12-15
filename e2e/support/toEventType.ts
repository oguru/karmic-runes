import { type EventType } from "@/models/events/EventType";

const EVENT_TYPES = ["released", "found", "moved", "note"] as const satisfies readonly EventType[];

const isEventType = (text: string): text is EventType =>
  EVENT_TYPES.some((candidate) => candidate === text);

export const toEventType = (text: string): EventType => {
  if (!isEventType(text)) throw new Error(`Unknown chapter type "${text}"`);

  return text;
};
