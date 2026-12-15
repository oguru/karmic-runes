import { JourneyChapter } from "@/components/organisms/JourneyTimeline/JourneyChapter";
import { type PublicEvent } from "@/models/events/PublicEvent";

import styles from "./JourneyTimeline.module.css";

type JourneyTimelineProps = {
  chapters: PublicEvent[];
  labelledBy: string;
};

export const JourneyTimeline = ({ chapters, labelledBy }: JourneyTimelineProps) => (
  <ol className={styles.timeline} aria-labelledby={labelledBy}>
    {chapters.map((chapter) => (
      <JourneyChapter key={chapter.id} chapter={chapter} />
    ))}
  </ol>
);
