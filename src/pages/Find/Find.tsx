import { useLoaderData } from "react-router";

import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { EmptyState } from "@/components/molecules/EmptyState/EmptyState";
import { getStoneTitle } from "@/utils/view/stones";

import { FindForm } from "./FindForm";
import { type FindLoaderData } from "./findLoader";

export const Find = () => {
  const { stone } = useLoaderData<FindLoaderData>();

  if (stone.visibility === "archived") {
    return (
      <EmptyState glyph="moon" heading={`${getStoneTitle(stone)} has retired`}>
        <p>This rune no longer takes new finds. Its story stays on its page.</p>
        <p>
          <ButtonLink tone="quiet" to={`/${stone.id}`}>
            Back to {getStoneTitle(stone)}
          </ButtonLink>
        </p>
      </EmptyState>
    );
  }

  return <FindForm stone={stone} />;
};
