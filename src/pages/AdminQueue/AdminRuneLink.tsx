import { Link } from "react-router";

import { ADMIN_PAGE_PATH } from "@/constants/admin";
import targets from "@/styles/targets.module.css";
import { describeRuneNumber } from "@/utils/view/stones";

type AdminRuneLinkProps = { stoneId: number; stoneNumber: number; stoneName: string | null };

/**
 * The rune a queued item belongs to, linking to its editor.
 */
export const AdminRuneLink = ({ stoneId, stoneNumber, stoneName }: AdminRuneLinkProps) => (
  <Link className={targets.tapTarget} to={`${ADMIN_PAGE_PATH}/${stoneId}`}>
    {describeRuneNumber(stoneNumber)}
    {stoneName && ` · ${stoneName}`}
  </Link>
);
