import { ADMIN_STONES_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type AdminStoneSummary } from "@/models/stones/AdminStoneSummary";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminStonesLoader = () => fetchJson<ApiPage<AdminStoneSummary>>(ADMIN_STONES_PATH);
