import { isRouteErrorResponse, useRouteError } from "react-router";

import { EmptyState } from "@/components/molecules/EmptyState/EmptyState";
import { NotFound } from "@/pages/NotFound/NotFound";

export const RouteError = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  return (
    <EmptyState glyph="moon" heading="The archive is resting">
      <p>Something went wrong on our side. Please try again in a moment.</p>
    </EmptyState>
  );
};
