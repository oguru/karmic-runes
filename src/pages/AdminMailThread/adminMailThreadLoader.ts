import { data, type LoaderFunctionArgs } from "react-router";

import { ADMIN_MAIL_PATH } from "@/constants/admin";
import { type MailMessage } from "@/models/mail/MailMessage";
import { fetchJson } from "@/utils/api/fetchJson";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

/**
 * The conversation the message in the address belongs to, newest message first. Opening it marks
 * its received mail read.
 */
export const adminMailThreadLoader = async ({ params }: LoaderFunctionArgs) => {
  const id = parseRuneNumber(params.id ?? "");

  if (id === null) throw data(null, { status: 404 });

  const { messages } = await fetchJson<{ messages: MailMessage[] }>(`${ADMIN_MAIL_PATH}/${id}`);
  const [newest] = messages;

  if (!newest) throw data(null, { status: 404 });

  return { messages, newest };
};
