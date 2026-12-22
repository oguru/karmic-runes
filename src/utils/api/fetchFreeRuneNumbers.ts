import { ADMIN_FREE_NUMBERS_PATH } from "@/constants/admin";
import { fetchJson } from "@/utils/api/fetchJson";

/** The numbers no published or archived rune has, in order. */
export const fetchFreeRuneNumbers = async (): Promise<number[]> => {
  const { numbers } = await fetchJson<{ numbers: number[] }>(ADMIN_FREE_NUMBERS_PATH);

  return numbers;
};
