import { z } from "zod";

import { parseEventCursor } from "./eventCursor";
import {
  EVENTS_PAGE_SIZE,
  MAIL_PAGE_SIZE,
  MAX_PAGE_SIZE,
  QUEUE_PAGE_SIZE,
  REPORTS_PAGE_SIZE,
  STONES_PAGE_SIZE
} from "./paging";

const limitSchema = (defaultLimit: number) =>
  z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(defaultLimit);

const idPageQuery = (defaultLimit: number) =>
  z.object({
    before: z.coerce.number().int().positive().optional(),
    limit: limitSchema(defaultLimit)
  });

export const stonesQuery = idPageQuery(STONES_PAGE_SIZE);

export const queueQuery = idPageQuery(QUEUE_PAGE_SIZE);

export const reportsQuery = idPageQuery(REPORTS_PAGE_SIZE);

export const mailQuery = idPageQuery(MAIL_PAGE_SIZE);

export const eventsQuery = z.object({
  before: z
    .string()
    .transform(parseEventCursor)
    .pipe(z.object({ occurredAt: z.number(), id: z.number() }))
    .optional(),
  limit: limitSchema(EVENTS_PAGE_SIZE)
});
