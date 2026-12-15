import { Link } from "react-router";

import { NOT_FOUND_HEADING } from "@/constants/pageHeadings";

import styles from "./NotFound.module.css";

export const NotFound = () => (
  <section className={styles.notFound}>
    <h1>{NOT_FOUND_HEADING}</h1>
    <p>Nothing lives at this address. The runes are still out there, though.</p>
    <p>
      <Link to="/">Meet the runes</Link>
    </p>
  </section>
);
