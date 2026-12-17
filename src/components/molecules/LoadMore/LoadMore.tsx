import { Button } from "@/components/atoms/Button/Button";
import { type LoadMoreStatus } from "@/hooks/useLoadMore";

import styles from "./LoadMore.module.css";

type LoadMoreProps = {
  label: string;
  hasMore: boolean;
  status: LoadMoreStatus;
  onLoadMore: () => void;
};

export const LoadMore = ({ label, hasMore, status, onLoadMore }: LoadMoreProps) => {
  if (!hasMore && status !== "failed") return null;

  return (
    <div className={styles.loadMore}>
      {status === "failed" && <p role="alert">The archive is resting. Please try again.</p>}
      {hasMore && (
        <Button onClick={onLoadMore} disabled={status === "loading"}>
          {label}
        </Button>
      )}
    </div>
  );
};
