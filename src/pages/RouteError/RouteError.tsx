import { isRouteErrorResponse, useRouteError } from "react-router";

import { NotFound } from "@/pages/NotFound/NotFound";

export const RouteError = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  return (
    <section>
      <h1>The archive is resting</h1>
      <p>Something went wrong on our side. Please try again in a moment.</p>
    </section>
  );
};
