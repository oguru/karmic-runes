import { data, type LoaderFunctionArgs } from "react-router";

import { ADMIN_STONES_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type AdminStone } from "@/models/stones/AdminStone";
import { fetchFreeRuneNumbers } from "@/utils/api/fetchFreeRuneNumbers";
import { fetchJson } from "@/utils/api/fetchJson";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

export type AdminStoneLoaderData = {
  stone: AdminStone;
  events: ApiPage<PublicEvent>;
  freeNumbers: number[];
};

export const adminStoneLoader = async ({
  params
}: LoaderFunctionArgs): Promise<AdminStoneLoaderData> => {
  const runeNumber = parseRuneNumber(params.id ?? "");

  if (runeNumber === null) throw data(null, { status: 404 });

  const [stone, events, freeNumbers] = await Promise.all([
    fetchJson<AdminStone>(`${ADMIN_STONES_PATH}/${runeNumber}`),
    fetchJson<ApiPage<PublicEvent>>(`${ADMIN_STONES_PATH}/${runeNumber}/events`),
    fetchFreeRuneNumbers()
  ]);

  return { stone, events, freeNumbers };
};
