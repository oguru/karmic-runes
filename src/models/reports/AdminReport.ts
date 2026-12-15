import { type PublicEvent } from "@/models/events/PublicEvent";

import { type ReportReason } from "./ReportReason";

export type AdminReport = {
  id: number;
  reason: ReportReason;
  note: string | null;
  createdAt: number;
  stoneId: number;
  stoneNumber: number;
  stoneName: string | null;
  chapter: PublicEvent;
};
