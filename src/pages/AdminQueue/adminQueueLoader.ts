import { ADMIN_QUEUE_PATH, ADMIN_REPORTS_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type QueuedFind } from "@/models/events/QueuedFind";
import { type AdminReport } from "@/models/reports/AdminReport";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminQueueLoader = async () => {
  const [finds, reports] = await Promise.all([
    fetchJson<ApiPage<QueuedFind>>(ADMIN_QUEUE_PATH),
    fetchJson<ApiPage<AdminReport>>(ADMIN_REPORTS_PATH)
  ]);

  return { finds, reports };
};
