import { type ReactNode } from "react";

import { JourneyChapter } from "@/components/organisms/JourneyTimeline/JourneyChapter";
import { type PublicEvent } from "@/models/events/PublicEvent";

import styles from "./JourneyTimeline.module.css";

type JourneyTimelineProps = {
  chapters: PublicEvent[];
  labelledBy: string;
  imageBasePath?: string;
  renderActions?: (chapter: PublicEvent) => ReactNode;
};

export const JourneyTimeline = ({
  chapters,
  labelledBy,
  imageBasePath,
  renderActions
}: JourneyTimelineProps) => (
  <ol className={styles.timeline} aria-labelledby={labelledBy}>
    {chapters.map((chapter) => (
      <JourneyChapter
        key={chapter.id}
        chapter={chapter}
        imageBasePath={imageBasePath}
        actions={renderActions?.(chapter)}
      />
    ))}
  </ol>
);
