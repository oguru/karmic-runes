import { useLoaderData } from "react-router";

import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { ADMIN_QUEUE_PATH, ADMIN_REPORTS_PATH } from "@/constants/admin";
import { QUEUE_HEADING, REPORTS_HEADING } from "@/constants/pageHeadings";
import { useLoadMore } from "@/hooks/useLoadMore";

import styles from "./AdminQueue.module.css";
import { type adminQueueLoader } from "./adminQueueLoader";
import { QueueItem } from "./QueueItem";
import { ReportItem } from "./ReportItem";

export const AdminQueue = () => {
  const { finds, reports } = useLoaderData<Awaited<ReturnType<typeof adminQueueLoader>>>();
  const pendingFinds = useLoadMore(finds, ADMIN_QUEUE_PATH);
  const openReports = useLoadMore(reports, ADMIN_REPORTS_PATH);

  return (
    <>
      <h1>{QUEUE_HEADING}</h1>
      {pendingFinds.items.length === 0 && <p>No finds are waiting for review.</p>}
      <div className={styles.queue}>
        {pendingFinds.items.map((find) => (
          <QueueItem key={find.id} find={find} />
        ))}
      </div>
      <LoadMore
        label="Show more"
        hasMore={pendingFinds.hasMore}
        status={pendingFinds.status}
        onLoadMore={pendingFinds.loadMore}
      />
      <h2>{REPORTS_HEADING}</h2>
      {openReports.items.length === 0 && <p>No reports are open.</p>}
      <div className={styles.queue}>
        {openReports.items.map((report) => (
          <ReportItem key={report.id} report={report} />
        ))}
      </div>
      <LoadMore
        label="Show more"
        hasMore={openReports.hasMore}
        status={openReports.status}
        onLoadMore={openReports.loadMore}
      />
    </>
  );
};
