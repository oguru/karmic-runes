import { Link } from "react-router";

import { EmptyState } from "@/components/molecules/EmptyState/EmptyState";
import { NOT_FOUND_HEADING } from "@/constants/pageHeadings";
import targets from "@/styles/targets.module.css";

export const NotFound = () => (
  <EmptyState glyph="compass" heading={NOT_FOUND_HEADING}>
    <p>Nothing lives at this address. The runes are still out there, though.</p>
    <p>
      <Link className={targets.tapTarget} to="/">
        Meet the runes
      </Link>
    </p>
  </EmptyState>
);
