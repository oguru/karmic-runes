import { useState } from "react";

import { type ApiPage } from "@/models/api/ApiPage";
import { fetchJson } from "@/utils/api/fetchJson";

export type LoadMoreStatus = "idle" | "loading" | "failed";

/**
 * Grows a list one API page at a time. `listPath` is the endpoint that accepts `before`.
 */
export const useLoadMore = <Item>(initialPage: ApiPage<Item>, listPath: string) => {
  const [items, setItems] = useState(initialPage.items);
  const [next, setNext] = useState(initialPage.next);
  const [status, setStatus] = useState<LoadMoreStatus>("idle");

  const loadMore = async () => {
    if (next === null || status === "loading") return;

    setStatus("loading");

    try {
      const page = await fetchJson<ApiPage<Item>>(`${listPath}?before=${encodeURIComponent(next)}`);

      setItems((current) => [...current, ...page.items]);
      setNext(page.next);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  return { items, hasMore: next !== null, status, loadMore };
};
