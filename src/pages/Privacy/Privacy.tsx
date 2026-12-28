import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { PRIVACY_LAST_UPDATED, PRIVACY_PHOTOGRAPHS_SECTION_ID } from "@/constants/privacy";
import {
  MAIL_RETENTION_DAYS,
  NETWORK_KEY_RETENTION_DAYS,
  REJECTED_RETENTION_DAYS
} from "@/constants/retention";
import { CONTACT_EMAIL, CONTACT_PATH } from "@/constants/site";
import { type ControllerNameResult } from "@/models/privacy/ControllerNameResult";
import article from "@/styles/article.module.css";
import { fetchControllerName } from "@/utils/api/fetchControllerName";

import styles from "./Privacy.module.css";

type ControllerState = { type: "hidden" | "loading" } | ControllerNameResult;

type DataItem = { heading: string; kept: string; why: string; basis: string; keptFor: string };

const DATA_ITEMS: DataItem[] = [
  {
    heading: "Your find",
    kept: "The photograph, the place and any comment you add.",
    why: "To show where the rune has been. Once a find is approved, its photograph, place and comment are public. A photograph and a place are needed to send a find; the comment is optional.",
    basis: "Legitimate interests: sharing a rune's journey is the whole point of the site.",
    keptFor: `For as long as the find is on the site, or until you ask for it to be removed. A find that is turned down is deleted after ${REJECTED_RETENTION_DAYS} days.`
  },
  {
    heading: "Your email address, if you give it with a find",
    kept: "The address, which is never shown on the site.",
    why: "To email you when someone else finds that rune, once your find is approved. This is optional.",
    basis:
      "Your consent. You give it by typing the address in, and you can withdraw it at any time with the link in every email.",
    keptFor: `Until you use that link. If your find is turned down, the address is deleted with it after ${REJECTED_RETENTION_DAYS} days.`
  },
  {
    heading: "A note sent from the Contact page, or an email to us",
    kept: "Your name, your email address, your message and the rune number if you give one.",
    why: "To read your note and write back. We need all three to do that.",
    basis: "Legitimate interests: answering someone who has written to us.",
    keptFor: `A copy is kept in a private mailbox on this site for ${MAIL_RETENTION_DAYS} days. The copy in the inbox of the person who runs the site is kept only as long as it is needed to reply.`
  },
  {
    heading: "A report about a photograph",
    kept: "The reason you chose, the note if you add one, and a scrambled network fingerprint (below).",
    why: "To check the photograph and keep the site safe and lawful.",
    basis: "Legitimate interests: keeping the site safe and lawful.",
    keptFor: `The report is kept until the find it is about is deleted. The fingerprint goes after ${NETWORK_KEY_RETENTION_DAYS} days.`
  },
  {
    heading: "A scrambled network fingerprint",
    kept: "When you send a find, a report or a note, part of your internet address is mixed with a secret key and only the scrambled result is kept, never the address itself.",
    why: "To stop one person flooding the site with finds, reports or notes.",
    basis: "Legitimate interests: preventing abuse.",
    keptFor: `${NETWORK_KEY_RETENTION_DAYS} days with a find or a report. With a note it is counted for up to a day.`
  }
];

export const Privacy = () => {
  const [controller, setController] = useState<ControllerState>({ type: "hidden" });
  const nameRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (controller.type === "found") nameRef.current?.focus();
  }, [controller.type]);

  const showController = async () => {
    setController({ type: "loading" });
    setController(await fetchControllerName());
  };

  return (
    <article className={article.article}>
      <h1>Privacy policy</h1>
      <p className={styles.updated}>Last updated {PRIVACY_LAST_UPDATED}</p>
      <p>
        Karmic Runes is a small project run by one person. This page says what is kept about you,
        why, for how long and what you can do about it. There are no accounts, no analytics and no
        advertising, and your details are never sold.
      </p>
      <section aria-labelledby="controller-heading">
        <h2 id="controller-heading">Who is responsible</h2>
        <p>
          One person runs Karmic Runes and decides what is kept and why, which makes them the
          &ldquo;data controller&rdquo; under UK data protection law. Their name is kept out of the
          pages and the code of this site, and is fetched only when you ask for it.
        </p>
        <p>
          {controller.type === "found" ? (
            <strong ref={nameRef} tabIndex={-1}>
              {controller.name}
            </strong>
          ) : (
            <Button
              tone="quiet"
              disabled={controller.type === "loading"}
              aria-busy={controller.type === "loading"}
              onClick={showController}
            >
              Show the name
            </Button>
          )}
        </p>
        {controller.type === "failed" && <p role="alert">{controller.message}</p>}
        <p>
          You can write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the{" "}
          <Link to={`/${CONTACT_PATH}`} viewTransition>
            Contact page
          </Link>
          .
        </p>
      </section>
      <section aria-labelledby="kept-heading">
        <h2 id="kept-heading">What is kept and why</h2>
        {DATA_ITEMS.map(({ heading, kept, why, basis, keptFor }) => (
          <div key={heading} className={styles.item}>
            <h3>{heading}</h3>
            <p>{kept}</p>
            <dl className={styles.facts}>
              <dt>Why</dt>
              <dd>{why}</dd>
              <dt>Lawful basis</dt>
              <dd>{basis}</dd>
              <dt>Kept for</dt>
              <dd>{keptFor}</dd>
            </dl>
          </div>
        ))}
      </section>
      <section aria-labelledby={PRIVACY_PHOTOGRAPHS_SECTION_ID}>
        <h2 id={PRIVACY_PHOTOGRAPHS_SECTION_ID}>Photographs</h2>
        <p>
          Your original photograph and its file name are never kept. Your browser shrinks and
          re-saves the picture before it is sent, and the site keeps only resized copies under
          random names, with details such as the camera and the location removed.
        </p>
        <p>
          Photographs are public, so please avoid faces, number plates and house numbers. If a
          photograph shows you or your home and you would like it gone, use &ldquo;Report
          this&rdquo; on it or write to us, and it will be removed promptly.
        </p>
      </section>
      <section aria-labelledby="others-heading">
        <h2 id="others-heading">Who else handles your data</h2>
        <ul>
          <li>
            <strong>Cloudflare</strong> hosts the site and keeps its database and photographs. Its
            Turnstile check protects the forms from robots and sees your internet address to do
            that. It also receives mail sent to {CONTACT_EMAIL}.
          </li>
          <li>
            <strong>Resend</strong> sends the emails to people who asked to hear about a rune, and
            replies to notes.
          </li>
          <li>
            <strong>Ko-fi</strong> is contacted only if you open the support form, and then its own
            privacy policy applies.
          </li>
        </ul>
        <p>
          Cloudflare and Resend are American companies, so your details can leave the UK. The
          transfers are covered by the UK&ndash;US data bridge, with standard contractual clauses as
          a back-up.
        </p>
      </section>
      <section aria-labelledby="cookies-heading">
        <h2 id="cookies-heading">Cookies and similar storage</h2>
        <p>
          Karmic Runes sets no cookies when you visit, and uses no analytics, advertising or
          tracking, so there is no cookie banner. Two things are worth knowing:
        </p>
        <ul>
          <li>
            The Turnstile check on the forms may keep a small item called{" "}
            <code>cf.turnstile.u</code> in your browser&rsquo;s local storage, so that it can
            recognise a real browser. It is needed for security, which is why the law allows it
            without asking you.
          </li>
          <li>
            If you open the Ko-fi form, Ko-fi may set its own cookies. Nothing is sent to Ko-fi
            until you do.
          </li>
        </ul>
      </section>
      <section aria-labelledby="rights-heading">
        <h2 id="rights-heading">Your rights</h2>
        <p>
          You can ask to see what is kept about you, to have it corrected or deleted, to limit how
          it is used, and to object to its use. Where you gave consent, such as for emails about a
          rune, you can withdraw it at any time. Write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and you will have an answer within
          a month.
        </p>
        <p>
          If you are unhappy with how your details are handled, you can complain to the Information
          Commissioner&rsquo;s Office at{" "}
          <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a> or on 0303
          123 1113.
        </p>
      </section>
    </article>
  );
};
