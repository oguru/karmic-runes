import { type LoaderFunctionArgs } from "react-router";

import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import { takeBootData } from "@/utils/api/bootData";
import { fetchJson } from "@/utils/api/fetchJson";

export const homeLoader = ({ request }: LoaderFunctionArgs) => {
  const bootData = takeBootData(new URL(request.url).pathname);

  if (bootData?.type === "home") return bootData.stones;

  return fetchJson<ApiPage<PublicStoneSummary>>("/api/stones");
};
