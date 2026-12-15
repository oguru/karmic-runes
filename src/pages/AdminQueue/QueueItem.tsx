import { Link } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { JourneyTimeline } from "@/components/organisms/JourneyTimeline/JourneyTimeline";
import {
  ADMIN_EVENTS_PATH,
  ADMIN_IMAGES_PATH,
  ADMIN_PAGE_PATH,
  APPROVE_FIND_LABEL,
  REJECT_FIND_LABEL
} from "@/constants/admin";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type QueuedFind } from "@/models/events/QueuedFind";
import { describeRuneNumber } from "@/utils/view/stones";

import styles from "./AdminQueue.module.css";

type QueueItemProps = { find: QueuedFind };

/**
 * One find waiting for the admin: the rune it is for, the chapter as it would appear in the
 * journey with its photographs, and the decision. Either decision removes it from the queue.
 */
export const QueueItem = ({ find }: QueueItemProps) => {
  const { run, busy, error } = useAdminAction();
  const headingId = `queued-find-${find.id}`;
  const decide = (action: "approve" | "reject") =>
    run(`${ADMIN_EVENTS_PATH}/${find.id}/${action}`, { method: "POST" });

  return (
    <article className={styles.item} aria-labelledby={headingId}>
      <h2 id={headingId}>
        <Link to={`${ADMIN_PAGE_PATH}/${find.stoneId}`}>
          {describeRuneNumber(find.stoneId)}
          {find.stoneName && ` · ${find.stoneName}`}
        </Link>
      </h2>
      <JourneyTimeline
        chapters={[find]}
        labelledBy={headingId}
        imageBasePath={ADMIN_IMAGES_PATH}
        renderActions={() => (
          <div className={styles.actions}>
            <Button onClick={() => decide("approve")} disabled={busy}>
              {APPROVE_FIND_LABEL}
            </Button>
            <Button onClick={() => decide("reject")} disabled={busy}>
              {REJECT_FIND_LABEL}
            </Button>
            {error && <p role="alert">{error}</p>}
          </div>
        )}
      />
    </article>
  );
};
