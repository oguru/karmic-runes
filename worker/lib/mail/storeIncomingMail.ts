import PostalMime, { type Email } from "postal-mime";

import { CONTACT_LIMITS } from "@/constants/contact";
import { MAIL_LIMITS } from "@/constants/mail";

import { cleanParagraphs, cleanText } from "../textInput";
import { countMail, insertMail } from "./mailRecords";

const MAX_READ_BYTES = 131_072;
const MAX_STORED_BODY_LENGTH = 20_000;
const MAILBOX_CAPACITY = 2000;
const NO_SUBJECT = "(no subject)";
const MESSAGE_ID_PATTERN = /^<[^<>\s]{1,200}>$/;

const readStart = async (stream: ReadableStream<Uint8Array>, limit: number) => {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  while (size < limit) {
    const { done, value } = await reader.read();

    if (done) break;

    chunks.push(value);
    size += value.byteLength;
  }

  return new Blob(chunks).slice(0, limit);
};

const isPartialCopy = (message: ForwardableEmailMessage, email: Email) =>
  message.rawSize > MAX_READ_BYTES ||
  email.attachments.length > 0 ||
  (email.text === undefined && email.html !== undefined);

const readMessageId = (messageId: string | undefined) =>
  messageId && MESSAGE_ID_PATTERN.test(messageId) ? messageId : null;

/**
 * Keeps a plain-text copy of mail that has just been forwarded, so it can be read and answered in
 * the admin mailbox. Only the first 128 KiB is read: the Workers Free plan allows 10 ms of CPU, and
 * parsing costs about 1 ms per 100 KiB. That is the whole text of any ordinary email; the pictures
 * and files that make a message large come after it and are not kept. Nothing is stored once the
 * mailbox holds 2,000 messages, so a flood of mail cannot fill the database.
 */
export const storeIncomingMail = async (
  db: D1Database,
  message: ForwardableEmailMessage
): Promise<void> => {
  if ((await countMail(db)) >= MAILBOX_CAPACITY) {
    console.warn("Mailbox full: a copy of incoming mail was not kept");

    return;
  }

  const email = await PostalMime.parse(await readStart(message.raw, MAX_READ_BYTES));

  await insertMail(db, {
    direction: "received",
    origin: "email",
    correspondentName: cleanText(email.from?.name ?? "").slice(0, CONTACT_LIMITS.name) || null,
    correspondentEmail: (email.from?.address ?? message.from)
      .toLowerCase()
      .slice(0, MAIL_LIMITS.email),
    subject: cleanText(email.subject ?? "").slice(0, MAIL_LIMITS.subject) || NO_SUBJECT,
    body: cleanParagraphs(email.text ?? "").slice(0, MAX_STORED_BODY_LENGTH),
    messageId: readMessageId(email.messageId),
    isPartial: isPartialCopy(message, email)
  });
};
