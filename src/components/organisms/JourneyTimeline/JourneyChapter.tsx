import { type ReactNode } from "react";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { dateFromSeconds, formatDate } from "@/utils/view/dates";
import { describeChapterTitle, describeOutcome } from "@/utils/view/journey";

import styles from "./JourneyChapter.module.css";

type JourneyChapterProps = {
  chapter: PublicEvent;
  imageBasePath?: string;
  actions?: ReactNode;
};

export const JourneyChapter = ({ chapter, imageBasePath, actions }: JourneyChapterProps) => {
  const date = dateFromSeconds(chapter.occurredAt);
  const outcome = describeOutcome(chapter);

  return (
    <li className={styles.chapter}>
      <h3 className={styles.title}>{describeChapterTitle(chapter)}</h3>
      <p className={styles.meta}>
        <time dateTime={date.toISOString()}>{formatDate(date)}</time>
        {outcome && <> · {outcome}</>}
      </p>
      {chapter.body && chapter.type === "found" && (
        <blockquote className={styles.comment}>{chapter.body}</blockquote>
      )}
      {chapter.body && chapter.type !== "found" && <p>{chapter.body}</p>}
      {chapter.images.map((image) => (
        <StonePhoto
          key={image.id}
          image={image}
          sizes="(min-width: 48rem) 28rem, 90vw"
          basePath={imageBasePath}
        />
      ))}
      {actions}
    </li>
  );
};
