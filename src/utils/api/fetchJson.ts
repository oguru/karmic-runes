import { data } from "react-router";

/**
 * Fetches a public API path as JSON. A failed response is thrown as router data so a loader sends
 * it to the route's error element with the same status.
 */
export const fetchJson = async <Result>(path: string): Promise<Result> => {
  const response = await fetch(path);

  if (!response.ok) throw data(null, { status: response.status });

  return response.json();
};
