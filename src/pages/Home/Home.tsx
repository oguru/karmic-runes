import { useLoaderData } from "react-router";

import { HomeArchive } from "./HomeArchive";
import { HomeHero } from "./HomeHero";
import { type homeLoader } from "./homeLoader";
import { HowItWorks } from "./HowItWorks";

export const Home = () => {
  const { wayStones, stones } = useLoaderData<typeof homeLoader>();

  return (
    <>
      <HomeHero wayStones={wayStones} />
      <HowItWorks />
      {stones.items.length > 0 && <HomeArchive firstPage={stones} />}
    </>
  );
};
