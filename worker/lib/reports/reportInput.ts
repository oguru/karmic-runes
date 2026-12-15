import { z } from "zod";

import { REPORT_NOTE_LIMIT, REPORT_REASONS } from "@/constants/reports";

import { FindRefusedError } from "../finds/findRefusals";
import { parseJsonBody } from "../parseJsonBody";
import { optionalText } from "../textInput";

const reportSchema = z.object({
  eventId: z.number().int().positive(),
  reason: z.enum(REPORT_REASONS),
  note: optionalText(REPORT_NOTE_LIMIT)
});

export type ReportInput = z.output<typeof reportSchema>;

/**
 * The chapter, reason and note of a report, with the note cleaned to plain text and limited.
 * Throws `FindRefusedError` when the body is not a report.
 */
export const parseReportInput = async (request: Request): Promise<ReportInput> => {
  const parsed = await parseJsonBody(request, reportSchema);

  if (!parsed.success) throw new FindRefusedError("invalid_report");

  return parsed.data;
};
