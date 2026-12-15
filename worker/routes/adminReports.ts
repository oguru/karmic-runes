import { type Context, Hono } from "hono";

import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import { type AdminEnv } from "../lib/adminSession";
import { INVALID_REQUEST, NOT_FOUND } from "../lib/apiErrors";
import { reportsQuery } from "../lib/pageQueries";
import { toApiPage } from "../lib/paging";
import {
  dismissReport,
  hideReportedChapter,
  listOpenReports
} from "../lib/reports/reportModeration";

const respondToResolution = async (
  context: Context<AdminEnv>,
  resolve: (db: D1Database, id: number) => Promise<boolean>
) => {
  const id = parseRuneNumber(context.req.param("id") ?? "");

  if (id === null || !(await resolve(context.env.DB, id))) return context.json(NOT_FOUND, 404);

  return context.body(null, 204);
};

export const adminReports = new Hono<AdminEnv>();

adminReports.get("/", async (context) => {
  const query = reportsQuery.safeParse(context.req.query());

  if (!query.success) return context.json(INVALID_REQUEST, 400);

  const { before = null, limit } = query.data;
  const page = await listOpenReports(context.env.DB, { before, limit });

  return context.json(toApiPage(page, String));
});

adminReports.post("/:id/hide", (context) => respondToResolution(context, hideReportedChapter));

adminReports.post("/:id/dismiss", (context) => respondToResolution(context, dismissReport));
