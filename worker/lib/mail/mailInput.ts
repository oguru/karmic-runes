import { z } from "zod";

import { MAIL_LIMITS } from "@/constants/mail";

import { multilineText, requiredText } from "../textInput";

export const outgoingMailSchema = z.object({
  to: z.string().trim().toLowerCase().max(MAIL_LIMITS.email).pipe(z.email()),
  subject: requiredText(MAIL_LIMITS.subject),
  body: multilineText(MAIL_LIMITS.body),
  replyToId: z.number().int().positive().optional()
});
