import { Link } from "react-router";

import { PRIVACY_PATH } from "@/constants/site";

/** A link to the privacy policy that opens in a new tab, so a form being filled in is not lost. */
export const PrivacyLink = () => (
  <Link to={`/${PRIVACY_PATH}`} target="_blank" rel="noopener noreferrer">
    Privacy policy
  </Link>
);
