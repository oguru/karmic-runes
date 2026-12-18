import { Hono } from "hono";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { outgoingMailSchema } from "../lib/mail/mailInput";
import {
  deleteMail,
  findMail,
  insertMail,
  listMail,
  readConversation
} from "../lib/mail/mailRecords";
import { sendMail } from "../lib/mail/sendMail";
import { mailQuery } from "../lib/pageQueries";
import { toApiPage } from "../lib/paging";
import { parseJsonBody } from "../lib/parseJsonBody";

const SEND_FAILURES = {
  not_configured: { body: { error: "mail_not_configured" }, status: 503 },
  limit_reached: { body: { error: "mail_limit_reached" }, status: 429 },
  refused: { body: { error: "mail_not_sent" }, status: 502 }
} as const;

export const adminMail = new Hono<AdminEnv>();

adminMail.get("/", async (context) => {
  const query = mailQuery.safeParse(context.req.query());

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;

  return context.json(toApiPage(await listMail(context.env.DB, { before, limit }), String));
});

adminMail.get("/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));
  const message = id === null ? null : await findMail(context.env.DB, id);

  if (!message) return context.json(NOT_FOUND, 404);

  const messages = await readConversation(context.env.DB, message.correspondent_email);

  return context.json({ messages });
});

adminMail.post("/", async (context) => {
  const fields = await parseJsonBody(context.req.raw, outgoingMailSchema);

  if (!fields.success) return context.json(INVALID_REQUEST, 400);

  const { to, subject, body, replyToId } = fields.data;
  const replyingTo = replyToId === undefined ? null : await findMail(context.env.DB, replyToId);
  const result = await sendMail(context.env, {
    to,
    subject,
    body,
    inReplyTo: replyingTo?.message_id ?? null
  });

  if (result !== "sent") {
    const failure = SEND_FAILURES[result];

    return context.json(failure.body, failure.status);
  }

  const id = await insertMail(context.env.DB, {
    direction: "sent",
    origin: "admin",
    correspondentName: replyingTo?.correspondent_name ?? null,
    correspondentEmail: to,
    subject,
    body
  });

  return context.json({ id }, 201);
});

adminMail.delete("/:id", async (context) => {
  const id = parseRuneNumber(context.req.param("id"));

  if (id === null || !(await deleteMail(context.env.DB, id))) {
    return context.json(NOT_FOUND, 404);
  }

  return context.body(null, 204);
});
