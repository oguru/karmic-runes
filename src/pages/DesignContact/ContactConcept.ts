import { type ComponentType } from "react";

import { type ContactLayoutProps } from "@/models/contact/ContactLayoutProps";

/** One way of arranging the contact page, with the thinking behind it for the examples page. */
export type ContactConcept = {
  id: string;
  name: string;
  summary: string;
  rationale: string;
  watchFor: string;
  Layout: ComponentType<ContactLayoutProps>;
};
