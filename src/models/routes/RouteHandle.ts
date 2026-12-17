export type HeaderTone = "paper" | "night";

/** What a route says about the page chrome around it, read from the route's `handle`. */
export type RouteHandle = { headerTone?: HeaderTone };
