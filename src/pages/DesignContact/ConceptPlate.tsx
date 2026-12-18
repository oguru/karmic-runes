import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { DESIGN_CONTACT_PATH } from "@/constants/design";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import { ConceptDemo } from "./ConceptDemo";
import styles from "./ConceptPlate.module.css";
import { type ContactConcept } from "./ContactConcept";

type ConceptPlateProps = { concept: ContactConcept; index: string };

type View = "desktop" | "phone";

/**
 * One concept, working. It can be seen at the width of this page or in a phone-sized frame (a
 * page of its own, so its media queries see a phone), started again, or sent for the viewer to
 * watch its sent state arrive.
 */
export const ConceptPlate = ({ concept, index }: ConceptPlateProps) => {
  const [view, setView] = useState<View>("desktop");
  const [run, setRun] = useState({ round: 0, autoSend: false });

  const restart = (autoSend: boolean) => setRun(({ round }) => ({ round: round + 1, autoSend }));

  const phoneSearch = new URLSearchParams({
    concept: concept.id,
    ...(run.autoSend && { state: "sent" })
  });

  return (
    <section id={concept.id} className={styles.plate} aria-labelledby={`${concept.id}-title`}>
      <header className={styles.header}>
        <div className={styles.intro}>
          <p className={styles.index}>{index}</p>
          <h2 id={`${concept.id}-title`} className={styles.name}>
            {concept.name}
          </h2>
          <p className={classNames(typography.hand, styles.summary)}>{concept.summary}</p>
        </div>
        <div className={styles.notes}>
          <p>{concept.rationale}</p>
          <p>
            <strong>Watch for: </strong>
            {concept.watchFor}
          </p>
        </div>
      </header>
      <div className={styles.toolbar} role="group" aria-label={`${concept.name} controls`}>
        <Button
          tone={view === "desktop" ? "primary" : "quiet"}
          aria-pressed={view === "desktop"}
          onClick={() => setView("desktop")}
        >
          Desktop
        </Button>
        <Button
          tone={view === "phone" ? "primary" : "quiet"}
          aria-pressed={view === "phone"}
          onClick={() => setView("phone")}
        >
          Phone
        </Button>
        <Button onClick={() => restart(false)}>Start again</Button>
        <Button onClick={() => restart(true)}>Show the sent state</Button>
      </div>
      {view === "desktop" ? (
        <div className={styles.desktop}>
          <ConceptDemo key={run.round} concept={concept} autoSend={run.autoSend} />
        </div>
      ) : (
        <div className={styles.phone}>
          <iframe
            key={run.round}
            className={styles.screen}
            title={`${concept.name} on a phone`}
            src={`/${DESIGN_CONTACT_PATH}?${phoneSearch}`}
          />
        </div>
      )}
    </section>
  );
};
