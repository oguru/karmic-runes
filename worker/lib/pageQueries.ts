import { z } from "zod";

import { parseEventCursor } from "./eventCursor";
import { EVENTS_PAGE_SIZE, MAX_PAGE_SIZE, STONES_PAGE_SIZE } from "./paging";

const limitSchema = (defaultLimit: number) =>
  z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(defaultLimit);

export const stonesQuery = z.object({
  before: z.coerce.number().int().positive().optional(),
  limit: limitSchema(STONES_PAGE_SIZE)
});

export const eventsQuery = z.object({
  before: z
    .string()
    .transform(parseEventCursor)
    .pipe(z.object({ occurredAt: z.number(), id: z.number() }))
    .optional(),
  limit: limitSchema(EVENTS_PAGE_SIZE)
});
