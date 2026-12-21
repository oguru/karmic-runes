/** How asking for the name of the person responsible for the site's data ended. */
export type ControllerNameResult =
  { type: "found"; name: string } | { type: "failed"; message: string };
