import { useSearchParams } from "react-router";

import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import { ConceptDemo } from "./ConceptDemo";
import { ConceptPlate } from "./ConceptPlate";
import { CONTACT_CONCEPTS } from "./concepts";
import styles from "./DesignContact.module.css";

/**
 * A dev-only page that explores ways of arranging the contact page, each concept working with a
 * pretend send. `?concept=` shows one alone, as the phone frames do, and `?state=sent` has it send
 * itself after a moment. It is deleted once a direction is chosen.
 */
export const DesignContact = () => {
  const [searchParams] = useSearchParams();
  const alone = CONTACT_CONCEPTS.find(({ id }) => id === searchParams.get("concept"));

  if (alone) return <ConceptDemo concept={alone} autoSend={searchParams.get("state") === "sent"} />;

  return (
    <article className={styles.page}>
      <header className={styles.intro}>
        <p className={typography.eyebrow}>Design exploration, not linked from the site</p>
        <h1 className={styles.title}>The contact page</h1>
        <p className={classNames(typography.hand, styles.lede)}>
          Someone has a question, or a story about a stone. Writing to you should feel like writing
          to the person who painted it.
        </p>
        <p className={styles.note}>
          Three different ways to arrange the same form: the same fields, the same words, the same
          privacy note and the same success message. Each works end to end with a pretend send, so
          write something and send it. Phone shows it in a frame the width of a phone, where
          everything is laid out again. The letter is the one wired to the real contact page.
        </p>
      </header>
      <nav className={styles.contents} aria-label="All concepts">
        <ol className={styles.contentsList}>
          {CONTACT_CONCEPTS.map((concept, i) => (
            <li key={concept.id}>
              <a href={`#${concept.id}`}>
                <span className={styles.contentsIndex}>{String(i + 1).padStart(2, "0")}</span>{" "}
                {concept.name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {CONTACT_CONCEPTS.map((concept, i) => (
        <ConceptPlate key={concept.id} concept={concept} index={String(i + 1).padStart(2, "0")} />
      ))}
    </article>
  );
};
