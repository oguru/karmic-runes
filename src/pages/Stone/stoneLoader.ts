import { data, type LoaderFunctionArgs } from "react-router";

import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { type PublicStone } from "@/models/stones/PublicStone";
import { takeBootData } from "@/utils/api/bootData";
import { fetchJson } from "@/utils/api/fetchJson";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

export type StoneLoaderData = { stone: PublicStone; events: ApiPage<PublicEvent> };

export const stoneLoader = async ({
  params,
  request
}: LoaderFunctionArgs): Promise<StoneLoaderData> => {
  const bootData = takeBootData(new URL(request.url).pathname);

  if (bootData?.type === "stone") return { stone: bootData.stone, events: bootData.events };
  if (bootData?.type === "notFound") throw data(null, { status: 404 });

  const runeNumber = parseRuneNumber(params.id ?? "");

  if (runeNumber === null) throw data(null, { status: 404 });

  const [stone, events] = await Promise.all([
    fetchJson<PublicStone>(`/api/stones/${runeNumber}`),
    fetchJson<ApiPage<PublicEvent>>(`/api/stones/${runeNumber}/events`)
  ]);

  return { stone, events };
};
