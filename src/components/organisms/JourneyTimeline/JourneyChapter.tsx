import { type ReactNode } from "react";

import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { CHAPTER_GLYPHS } from "@/constants/journey";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { dateFromSeconds, formatDate } from "@/utils/view/dates";
import { describeChapterTitle } from "@/utils/view/journey";

import styles from "./JourneyChapter.module.css";

type JourneyChapterProps = {
  chapter: PublicEvent;
  imageBasePath?: string;
  actions?: ReactNode;
};

/**
 * One stop on a rune's trail: a pebble marker for the type of chapter, then the date as a journal
 * heading, the title, the finder's note and any photographs tucked in as taped prints.
 */
export const JourneyChapter = ({ chapter, imageBasePath, actions }: JourneyChapterProps) => {
  const date = dateFromSeconds(chapter.occurredAt);

  return (
    <li className={styles.chapter} data-type={chapter.type}>
      <span className={styles.marker} aria-hidden="true">
        <Glyph name={CHAPTER_GLYPHS[chapter.type]} />
      </span>
      <div className={styles.body}>
        <h3 className={styles.title}>{describeChapterTitle(chapter)}</h3>
        <p className={styles.meta}>
          <time dateTime={date.toISOString()}>{formatDate(date)}</time>
        </p>
        {chapter.body && chapter.type === "found" && (
          <blockquote className={styles.comment}>{chapter.body}</blockquote>
        )}
        {chapter.body && chapter.type !== "found" && <p>{chapter.body}</p>}
        {chapter.images.length > 0 && (
          <div className={styles.photos}>
            {chapter.images.map((image) => (
              <StonePhoto
                key={image.id}
                image={image}
                sizes="(min-width: 48rem) 26rem, 80vw"
                basePath={imageBasePath}
                frame="snapshot"
              />
            ))}
          </div>
        )}
        {actions}
      </div>
    </li>
  );
};
