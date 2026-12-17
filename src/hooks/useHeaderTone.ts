import { useMatches } from "react-router";

import { type HeaderTone, type RouteHandle } from "@/models/routes/RouteHandle";

const isRouteHandle = (handle: unknown): handle is RouteHandle =>
  typeof handle === "object" && handle !== null;

/**
 * The tone the current page asks the site header to wear: paper unless its route says night. A
 * route whose loader failed shows the error page instead of its night scene, so it stays paper.
 */
export const useHeaderTone = (): HeaderTone => {
  const [current] = useMatches().slice(-1);

  if (current?.loaderData === undefined || !isRouteHandle(current.handle)) return "paper";

  return current.handle.headerTone ?? "paper";
};
