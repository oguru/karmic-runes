import { Link } from "react-router";

import { type PublicStone } from "@/models/stones/PublicStone";
import { getStoneTitle } from "@/utils/view/stones";

import styles from "./Find.module.css";

type FindConfirmationProps = { stone: PublicStone };

export const FindConfirmation = ({ stone }: FindConfirmationProps) => (
  <section className={styles.page}>
    <h1>Thank you</h1>
    <p>The curator checks every find; yours will appear soon.</p>
    <p>
      Please leave runes only where it is safe and allowed, and never in protected sites. Your
      photograph and words become public once they are approved.
    </p>
    <p>
      <Link to={`/${stone.id}`}>Back to {getStoneTitle(stone)}</Link>
    </p>
  </section>
);
