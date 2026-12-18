import { MAIL_RETENTION_DAYS } from "@/constants/retention";
import { CONTACT_EMAIL } from "@/constants/site";

import styles from "./About.module.css";

export const About = () => (
  <article className={styles.about}>
    <h1>About Karmic Runes</h1>
    <section aria-labelledby="what-heading">
      <h2 id="what-heading">What this is</h2>
      <p>
        Karmic Runes are hand-painted stones, each with a number, a story and a journey. They are
        released into the world for people to find, photograph and leave for the next person.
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
        There are no accounts and no tracking cookies. When you report a find we keep your
        photograph and your words, plus a scrambled network fingerprint for 30 days to stop abuse.
        Photographs are public, so please avoid faces, number plates and house numbers.
      </p>
      <p>
        A note sent from the Contact page, or an email to {CONTACT_EMAIL}, reaches me by email and a
        copy is kept in a private mailbox on this site for {MAIL_RETENTION_DAYS} days, so that I can
        write back. Nobody else can read it. For a note, a scrambled network fingerprint is also
        counted for up to a day, to stop abuse. Your name and address are used only to write back.
      </p>
      <p>
        If you choose to support us, the Ko-fi form opens inside the Support page. Nothing is sent
        to Ko-fi until you do, and then Ko-fi&rsquo;s own privacy policy applies, including any
        cookies it sets.
      </p>
    </section>
  </article>
);
