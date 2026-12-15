import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { JourneyTimeline } from "@/components/organisms/JourneyTimeline/JourneyTimeline";
import { JOURNEY_HEADING } from "@/constants/pageHeadings";
import { useLoadMore } from "@/hooks/useLoadMore";
import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicEvent } from "@/models/events/PublicEvent";

import styles from "./Stone.module.css";

type StoneJourneyProps = {
  stoneId: number;
  firstPage: ApiPage<PublicEvent>;
};

export const StoneJourney = ({ stoneId, firstPage }: StoneJourneyProps) => {
  const { items, hasMore, status, loadMore } = useLoadMore(
    firstPage,
    `/api/stones/${stoneId}/events`
  );

  return (
    <section className={styles.section} aria-labelledby="journey-heading">
      <h2 id="journey-heading">{JOURNEY_HEADING}</h2>
      {items.length === 0 ? (
        <p>No chapters yet. This rune is waiting for its story to begin.</p>
      ) : (
        <JourneyTimeline chapters={items} labelledBy="journey-heading" />
      )}
      <LoadMore label="Earlier chapters" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </section>
  );
};
