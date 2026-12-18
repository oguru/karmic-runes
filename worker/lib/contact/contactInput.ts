import { z } from "zod";

import { CONTACT_LIMITS } from "@/constants/contact";

import { FindRefusedError } from "../finds/findRefusals";
import { parseJsonBody } from "../parseJsonBody";
import { multilineText, requiredText } from "../textInput";

const contactSchema = z.object({
  name: requiredText(CONTACT_LIMITS.name),
  email: z.string().trim().max(CONTACT_LIMITS.email).pipe(z.email()),
  message: multilineText(CONTACT_LIMITS.message),
  runeNumber: z
    .number()
    .int()
    .positive()
    .max(10 ** CONTACT_LIMITS.runeNumberDigits - 1)
    .optional()
});

export type ContactInput = z.output<typeof contactSchema>;

/**
 * The name, email address, message and optional rune number of a note, with text cleaned and
 * limited. Throws `FindRefusedError` when the body is not a note.
 */
export const parseContactInput = async (request: Request): Promise<ContactInput> => {
  const parsed = await parseJsonBody(request, contactSchema);

  if (!parsed.success) throw new FindRefusedError("invalid_contact");

  return parsed.data;
};
