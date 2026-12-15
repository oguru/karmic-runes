import { ADMIN_QUEUE_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type QueuedFind } from "@/models/events/QueuedFind";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminQueueLoader = () => fetchJson<ApiPage<QueuedFind>>(ADMIN_QUEUE_PATH);
