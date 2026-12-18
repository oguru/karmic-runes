import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import { ConceptCard } from "./ConceptCard";
import { ConceptPlate } from "./ConceptPlate";
import { NUMBER_CONCEPTS, REFERENCE_CONCEPTS } from "./concepts";
import styles from "./DesignNumbers.module.css";
import { MOCK_STONES } from "./mockStones";
import { NumberFilters } from "./NumberFilters";

type BriefItem = { title: string; text: string };

type BriefListProps = { title: string; items: BriefItem[] };

const CONCEPTS = [...REFERENCE_CONCEPTS, ...NUMBER_CONCEPTS];
const RANK_NAMES = ["", "First", "Second", "Third"];
const [, PICK_STONE] = MOCK_STONES;

const PICKS = NUMBER_CONCEPTS.flatMap((concept) =>
  concept.pick ? [{ concept, ...concept.pick }] : []
).sort((first, second) => first.rank - second.rank);

const CRITIQUE: BriefItem[] = [
  {
    title: "Two geometries argue.",
    text: "A perfect circle with concentric rings was laid on an organic pebble. The two outlines compete, and the eye keeps measuring the gap between them."
  },
  {
    title: "It is a badge, not a label.",
    text: "Saturated red, a heavy shadow and the same tilt on every stone read as interface chrome sitting on the photograph, not something that belongs to it."
  },
  {
    title: "It has no material.",
    text: "The old paper tag was tactile and a little imperfect. The seal is glossy and exact, so the number lost the one hand-made moment on the card."
  }
];

const PRINCIPLES: BriefItem[] = [
  {
    title: "The stone is the hero.",
    text: "The number never covers the stone. It lives in the negative space the pebble frame leaves at its corners, or off the photograph altogether."
  },
  {
    title: "One material, real physics.",
    text: "Paper that tears and casts a shadow, ink that bleeds into fibre, tape that crinkles. Nothing glossy, nothing that behaves like interface."
  },
  {
    title: "Follow the pebble or stay clear of it.",
    text: "Either take the stone's own outline as the guide, or sit at a clear angle to it. Never add a second shape that competes."
  },
  {
    title: "A container only if it earns one.",
    text: "Five of the eleven concepts have no container at all, to test how much of the number's job a shape actually does."
  },
  {
    title: "Works at every size.",
    text: "Each label is drawn in its photograph's own units, so it holds on the grid, on a rune's page and on the small home-trail stones, for one, two and three digits."
  }
];

const BriefList = ({ title, items }: BriefListProps) => (
  <section className={styles.briefSection}>
    <h2 className={styles.briefTitle}>{title}</h2>
    <ul className={styles.briefList}>
      {items.map((item) => (
        <li key={item.title}>
          <strong>{item.title}</strong> {item.text}
        </li>
      ))}
    </ul>
  </section>
);

/**
 * A dev-only page that explores ways of showing a rune's number, each concept beside the previous
 * and current designs on mock stones. It is deleted once a direction is chosen.
 */
export const DesignNumbers = () => (
  <article className={styles.page}>
    <NumberFilters />
    <header className={styles.intro}>
      <p className={typography.eyebrow}>Design exploration, not linked from the site</p>
      <h1 className={styles.title}>Rune numbers</h1>
      <p className={classNames(typography.hand, styles.lede)}>
        The number should feel like part of the stone&rsquo;s world, not a sticker laid over it.
      </p>
      <p className={styles.note}>
        Below are the two earlier designs and eleven new ones, each shown in the three places a
        number appears: the grid of runes, a rune&rsquo;s own page and the home trail. Every concept
        is built from the live site&rsquo;s own card, header and trail styles, so the number is the
        only thing that changes. The stones are mocks: Fernlight (7), Saltwind (24) and Frostbell
        (108) cover one, two and three digits and three different pebble shapes. Nothing here is
        live.
      </p>
    </header>
    <div className={styles.brief}>
      <BriefList title="What the current seal gets wrong" items={CRITIQUE} />
      <BriefList title="What the concepts work from" items={PRINCIPLES} />
    </div>
    <section className={styles.picks} aria-labelledby="picks-title">
      <h2 id="picks-title" className={styles.picksTitle}>
        The three I would choose between
      </h2>
      <ol className={styles.pickList}>
        {PICKS.map(({ concept, rank, reason }) => (
          <li key={concept.id} className={styles.pickItem}>
            <p className={classNames(typography.eyebrow, styles.rank)}>{RANK_NAMES[rank]}</p>
            <ConceptCard concept={concept} stone={PICK_STONE} />
            <h3 className={styles.pickName}>
              <a href={`#${concept.id}`}>{concept.name}</a>
            </h3>
            <p>{reason}</p>
          </li>
        ))}
      </ol>
    </section>
    <nav className={styles.contents} aria-label="All concepts">
      <h2 className={styles.briefTitle}>Every concept</h2>
      <ol className={styles.contentsList}>
        {CONCEPTS.map((concept, i) => (
          <li key={concept.id}>
            <a href={`#${concept.id}`}>
              <span className={styles.contentsIndex}>{String(i + 1).padStart(2, "0")}</span>{" "}
              {concept.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
    {CONCEPTS.map((concept, i) => (
      <ConceptPlate key={concept.id} concept={concept} index={String(i + 1).padStart(2, "0")} />
    ))}
  </article>
);
