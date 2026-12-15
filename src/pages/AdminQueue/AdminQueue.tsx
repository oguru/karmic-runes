import { useLoaderData } from "react-router";

import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { ADMIN_QUEUE_PATH } from "@/constants/admin";
import { QUEUE_HEADING } from "@/constants/pageHeadings";
import { useLoadMore } from "@/hooks/useLoadMore";

import styles from "./AdminQueue.module.css";
import { type adminQueueLoader } from "./adminQueueLoader";
import { QueueItem } from "./QueueItem";

export const AdminQueue = () => {
  const firstPage = useLoaderData<Awaited<ReturnType<typeof adminQueueLoader>>>();
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, ADMIN_QUEUE_PATH);

  return (
    <>
      <h1>{QUEUE_HEADING}</h1>
      {items.length === 0 && <p>No finds are waiting for review.</p>}
      <div className={styles.queue}>
        {items.map((find) => (
          <QueueItem key={find.id} find={find} />
        ))}
      </div>
      <LoadMore label="Show more" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </>
  );
};
