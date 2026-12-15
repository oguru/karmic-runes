import { type ReactNode } from "react";

import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { JourneyTimeline } from "@/components/organisms/JourneyTimeline/JourneyTimeline";
import { JOURNEY_HEADING } from "@/constants/pageHeadings";
import { useLoadMore } from "@/hooks/useLoadMore";
import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicEvent } from "@/models/events/PublicEvent";

type StoneJourneyProps = {
  eventsPath: string;
  firstPage: ApiPage<PublicEvent>;
  imageBasePath?: string;
  renderActions?: (chapter: PublicEvent) => ReactNode;
  children?: ReactNode;
};

const HEADING_ID = "journey-heading";

/**
 * A rune's journey, newest chapter first, with "Earlier chapters" for the rest. The admin editor
 * reuses it with its own photograph path and per-chapter controls.
 */
export const StoneJourney = ({
  eventsPath,
  firstPage,
  imageBasePath,
  renderActions,
  children
}: StoneJourneyProps) => {
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, eventsPath);

  return (
    <StoneSection headingId={HEADING_ID} heading={JOURNEY_HEADING}>
      {children}
      {items.length === 0 ? (
        <p>No chapters yet. This rune is waiting for its story to begin.</p>
      ) : (
        <JourneyTimeline
          chapters={items}
          labelledBy={HEADING_ID}
          imageBasePath={imageBasePath}
          renderActions={renderActions}
        />
      )}
      <LoadMore label="Earlier chapters" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </StoneSection>
  );
};
