import { type ReactNode } from "react";
import { Link } from "react-router";

import { PRIVACY_PATH } from "@/constants/site";

type PrivacyLinkProps = {
  section?: string;
  children?: ReactNode;
};

/** A link to the privacy policy that opens in a new tab, so a form being filled in is not lost. */
export const PrivacyLink = ({ section, children }: PrivacyLinkProps) => (
  <Link
    to={`/${PRIVACY_PATH}${section ? `#${section}` : ""}`}
    target="_blank"
    rel="noopener noreferrer"
  >
    {children ?? "Privacy policy"}
  </Link>
);
