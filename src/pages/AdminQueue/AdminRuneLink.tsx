import { Link } from "react-router";

import { ADMIN_PAGE_PATH } from "@/constants/admin";
import { describeRuneNumber } from "@/utils/view/stones";

type AdminRuneLinkProps = { stoneId: number; stoneName: string | null };

/**
 * The rune a queued item belongs to, linking to its editor.
 */
export const AdminRuneLink = ({ stoneId, stoneName }: AdminRuneLinkProps) => (
  <Link to={`${ADMIN_PAGE_PATH}/${stoneId}`}>
    {describeRuneNumber(stoneId)}
    {stoneName && ` · ${stoneName}`}
  </Link>
);
