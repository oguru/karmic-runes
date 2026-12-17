import { Button } from "@/components/atoms/Button/Button";
import { JourneyTimeline } from "@/components/organisms/JourneyTimeline/JourneyTimeline";
import {
  ADMIN_IMAGES_PATH,
  ADMIN_REPORTS_PATH,
  DISMISS_REPORT_LABEL,
  HIDE_REPORTED_CHAPTER_LABEL
} from "@/constants/admin";
import { REPORT_REASON_LABELS } from "@/constants/reports";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type AdminReport } from "@/models/reports/AdminReport";
import layout from "@/styles/layout.module.css";
import { dateFromSeconds, formatDate } from "@/utils/view/dates";

import { AdminRuneLink } from "./AdminRuneLink";

type ReportItemProps = { report: AdminReport };

/**
 * One open report: the rune, why it was reported, and the chapter as the public sees it with its
 * photographs. Hiding the chapter or dismissing the report closes the report and removes it from
 * the list.
 */
export const ReportItem = ({ report }: ReportItemProps) => {
  const { run, busy, error } = useAdminAction();
  const headingId = `report-${report.id}`;
  const reportedOn = dateFromSeconds(report.createdAt);
  const resolve = (action: "hide" | "dismiss") =>
    run(`${ADMIN_REPORTS_PATH}/${report.id}/${action}`, { method: "POST" });

  return (
    <article className={layout.stack} aria-labelledby={headingId}>
      <h3 id={headingId}>
        <AdminRuneLink
          stoneId={report.stoneId}
          stoneNumber={report.stoneNumber}
          stoneName={report.stoneName}
        />
      </h3>
      <p>
        {REPORT_REASON_LABELS[report.reason]} · reported on{" "}
        <time dateTime={reportedOn.toISOString()}>{formatDate(reportedOn)}</time>
      </p>
      {report.note && <p>{report.note}</p>}
      <JourneyTimeline
        chapters={[report.chapter]}
        labelledBy={headingId}
        imageBasePath={ADMIN_IMAGES_PATH}
        renderActions={() => (
          <div className={layout.actions}>
            <Button onClick={() => resolve("hide")} disabled={busy}>
              {HIDE_REPORTED_CHAPTER_LABEL}
            </Button>
            <Button onClick={() => resolve("dismiss")} disabled={busy}>
              {DISMISS_REPORT_LABEL}
            </Button>
            {error && <p role="alert">{error}</p>}
          </div>
        )}
      />
    </article>
  );
};
