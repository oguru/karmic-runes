import { type LoaderFunctionArgs } from "react-router";

import { type HomeData } from "@/models/api/HomeData";
import { takeBootData } from "@/utils/api/bootData";
import { fetchJson } from "@/utils/api/fetchJson";

export const homeLoader = ({ request }: LoaderFunctionArgs) => {
  const bootData = takeBootData(new URL(request.url).pathname);

  if (bootData?.type === "home") return bootData.home;

  return fetchJson<HomeData>("/api/home");
};
