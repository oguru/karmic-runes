import { Link, useLoaderData } from "react-router";

import { getStoneTitle } from "@/utils/view/stones";

import styles from "./Find.module.css";
import { FindForm } from "./FindForm";
import { type FindLoaderData } from "./findLoader";

export const Find = () => {
  const { stone } = useLoaderData<FindLoaderData>();

  if (stone.visibility === "archived") {
    return (
      <section className={styles.page}>
        <h1>{getStoneTitle(stone)} has retired</h1>
        <p>This rune no longer takes new finds. Its story stays on its page.</p>
        <p>
          <Link to={`/${stone.id}`}>Back to {getStoneTitle(stone)}</Link>
        </p>
      </section>
    );
  }

  return <FindForm stone={stone} />;
};
