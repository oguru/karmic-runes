import { ADMIN_STONES_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type AdminStoneSummary } from "@/models/stones/AdminStoneSummary";
import { fetchFreeRuneNumbers } from "@/utils/api/fetchFreeRuneNumbers";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminStonesLoader = async () => {
  const [firstPage, freeNumbers] = await Promise.all([
    fetchJson<ApiPage<AdminStoneSummary>>(ADMIN_STONES_PATH),
    fetchFreeRuneNumbers()
  ]);

  return { firstPage, freeNumbers };
};
