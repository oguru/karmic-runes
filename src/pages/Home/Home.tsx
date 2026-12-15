import { useLoaderData } from "react-router";

import { EmptyState } from "@/components/molecules/EmptyState/EmptyState";

import { type homeLoader } from "./homeLoader";
import { HomeRunes } from "./HomeRunes";

export const Home = () => {
  const firstPage = useLoaderData<typeof homeLoader>();

  if (firstPage.items.length === 0) {
    return (
      <EmptyState glyph="stone" heading="The first runes are being painted">
        <p>Come back soon to meet them.</p>
      </EmptyState>
    );
  }

  return <HomeRunes firstPage={firstPage} />;
};
