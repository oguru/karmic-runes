import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { StoneCard } from "@/components/molecules/StoneCard/StoneCard";
import { StoneGrid } from "@/components/molecules/StoneGrid/StoneGrid";
import { RUNES_SECTION_ID } from "@/constants/site";
import { useLoadMore } from "@/hooks/useLoadMore";
import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import motion from "@/styles/motion.module.css";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./HomeArchive.module.css";

type HomeArchiveProps = { firstPage: ApiPage<PublicStoneSummary> };

/** Every published rune, set out like an explorer's collection, a page at a time. */
export const HomeArchive = ({ firstPage }: HomeArchiveProps) => {
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, "/api/stones");

  return (
    <section id={RUNES_SECTION_ID} className={styles.archive} aria-labelledby="archive-heading">
      <header className={classNames(styles.header, motion.reveal)}>
        <h2 id="archive-heading" className={styles.heading}>
          The runes
        </h2>
        <p className={classNames(typography.hand, styles.note)}>
          Each one painted by hand, each one on a journey.
        </p>
      </header>
      <StoneGrid staggered>
        {items.map((stone) => (
          <li key={stone.id} className={motion.reveal}>
            <StoneCard stone={stone} />
          </li>
        ))}
      </StoneGrid>
      <LoadMore label="Show more" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </section>
  );
};
