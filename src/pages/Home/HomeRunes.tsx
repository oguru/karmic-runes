import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { StoneCard } from "@/components/molecules/StoneCard/StoneCard";
import { StoneGrid } from "@/components/molecules/StoneGrid/StoneGrid";
import { useLoadMore } from "@/hooks/useLoadMore";
import { type ApiPage } from "@/models/api/ApiPage";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";
import motion from "@/styles/motion.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./Home.module.css";

type HomeRunesProps = {
  firstPage: ApiPage<PublicStoneSummary>;
};

const sectionClassName = classNames(styles.section, motion.reveal);

const HOW_IT_WORKS = [
  "Find a rune hidden somewhere near you.",
  "Scan its code to read its story and share where you found it.",
  "Leave it for the next person to find."
];

export const HomeRunes = ({ firstPage }: HomeRunesProps) => {
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, "/api/stones");
  const featured = items.filter(({ featured: isFeatured }) => isFeatured);

  return (
    <>
      <section className={styles.hero}>
        <h1>Little painted stones, wandering the world</h1>
        <p>Each rune is hand-painted, hidden somewhere and left for you to find.</p>
        <p className={styles.heroLinks}>
          <a className={styles.heroLink} href="#runes">
            Meet the runes
          </a>
          <a className={styles.heroLink} href="#how-it-works">
            How it works
          </a>
        </p>
      </section>
      <section className={sectionClassName} aria-labelledby="how-it-works">
        <h2 id="how-it-works">How it works</h2>
        <ol className={styles.steps}>
          {HOW_IT_WORKS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {featured.length > 0 && (
        <section className={sectionClassName} aria-labelledby="featured-runes">
          <h2 id="featured-runes">Featured runes</h2>
          <ul className={styles.strip}>
            {featured.map((stone) => (
              <li key={stone.id}>
                <StoneCard stone={stone} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={sectionClassName} aria-labelledby="runes">
        <h2 id="runes">All runes</h2>
        <StoneGrid>
          {items.map((stone) => (
            <li key={stone.id}>
              <StoneCard stone={stone} />
            </li>
          ))}
        </StoneGrid>
        <LoadMore label="Show more" hasMore={hasMore} status={status} onLoadMore={loadMore} />
      </section>
    </>
  );
};
