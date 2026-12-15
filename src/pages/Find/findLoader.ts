import { data, type LoaderFunctionArgs } from "react-router";

import { type PublicStone } from "@/models/stones/PublicStone";
import { takeBootData } from "@/utils/api/bootData";
import { fetchJson } from "@/utils/api/fetchJson";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

export type FindLoaderData = { stone: PublicStone };

export const findLoader = async ({
  params,
  request
}: LoaderFunctionArgs): Promise<FindLoaderData> => {
  const bootData = takeBootData(new URL(request.url).pathname);

  if (bootData?.type === "find") return { stone: bootData.stone };
  if (bootData?.type === "notFound") throw data(null, { status: 404 });

  const runeNumber = parseRuneNumber(params.id ?? "");

  if (runeNumber === null) throw data(null, { status: 404 });

  return { stone: await fetchJson<PublicStone>(`/api/stones/${runeNumber}`) };
};
