import { type EventCursor } from "./publicQueries";

const EVENT_CURSOR = /^(?<occurredAt>[0-9]{1,12})\.(?<id>[0-9]{1,12})$/;

export const encodeEventCursor = ({ occurredAt, id }: EventCursor): string => `${occurredAt}.${id}`;

export const parseEventCursor = (raw: string): EventCursor | null => {
  const groups = EVENT_CURSOR.exec(raw)?.groups;

  return groups ? { occurredAt: Number(groups.occurredAt), id: Number(groups.id) } : null;
};
