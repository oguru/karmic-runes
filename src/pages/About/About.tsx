import { Link } from "react-router";

import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { HOW_THE_RUNES_WORK_SECTION_ID, PRIVACY_PATH } from "@/constants/site";
import article from "@/styles/article.module.css";

export const About = () => (
  <article className={article.article}>
    <h1>About Karmic Runes</h1>
    <section aria-labelledby="story-heading">
      <h2 id="story-heading">Once upon a stone</h2>
      <p>
        It all began years ago when we stumbled upon a little painted stone in Bristol which had an
        inscription saying we could keep it or pass it on, with a request to share a photo on a
        Facebook page that, sadly, we couldn&rsquo;t find.
      </p>
      <p>We loved the idea so much that we decided to carry it on, with a little extra magic.</p>
      <p>
        And so Karmic Runes were born. Each hand-painted runestone has its own name, story and
        powers, and a place here to record its adventures as it travels from hand to hand.
      </p>
    </section>
    <section aria-labelledby="how-heading" id={HOW_THE_RUNES_WORK_SECTION_ID}>
      <h2 id="how-heading">How the runes work</h2>
      <p>Every Karmic Rune holds two kinds of magic.</p>
      <h3>Karmic Power</h3>
      <p>
        Each rune is born with a certain amount of karmic power. Every discovery adds that same
        amount again. A rune born with 10 power grows to 20, then 30, and so on.
      </p>
      <p>
        Once you&rsquo;ve found a rune, you&rsquo;re forever connected to its journey. Wherever it
        travels, as its power grows, so does yours.
      </p>
      <h3>{PROPERTIES_HEADING}</h3>
      <p>
        Each rune carries its own unique gifts, bestowed upon you the moment you pick it up and
        staying with you even after the rune has left your hands.
      </p>
    </section>
    <section aria-labelledby="taking-part-heading">
      <h2 id="taking-part-heading">Taking part</h2>
      <p>
        Found one? Visit its web address, tell us where you found it and what you did with it.
        Please place runes only where it is safe and allowed, and never in protected sites.
      </p>
    </section>
    <section aria-labelledby="privacy-heading">
      <h2 id="privacy-heading">Privacy</h2>
      <p>
        There are no accounts and no tracking cookies. Photographs, places and words from a find are
        public once approved, so please avoid faces, number plates and house numbers. An email
        address left with a find is never shown and every email has a link to stop them.
      </p>
      <p>
        <Link to={`/${PRIVACY_PATH}`} viewTransition>
          Read the privacy policy
        </Link>{" "}
        for everything we keep, why, for how long and how to ask for it to be removed.
      </p>
    </section>
  </article>
);
