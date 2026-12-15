import { useLoaderData } from "react-router";

import styles from "./Home.module.css";
import { type homeLoader } from "./homeLoader";
import { HomeRunes } from "./HomeRunes";

export const Home = () => {
  const firstPage = useLoaderData<typeof homeLoader>();

  if (firstPage.items.length === 0) {
    return (
      <section className={styles.empty}>
        <h1>The first runes are being painted</h1>
        <p>Come back soon to meet them.</p>
      </section>
    );
  }

  return <HomeRunes firstPage={firstPage} />;
};
