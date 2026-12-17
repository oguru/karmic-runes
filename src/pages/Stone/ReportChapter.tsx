import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { type PublicEvent } from "@/models/events/PublicEvent";
import { describeChapterTitle } from "@/utils/view/journey";

import { ReportDialog } from "./ReportDialog";

type ReportChapterProps = { chapter: PublicEvent };

/**
 * "Report this" for a public chapter with a photograph; the dialog opens in place.
 */
export const ReportChapter = ({ chapter }: ReportChapterProps) => {
  const [reporting, setReporting] = useState(false);

  return (
    <>
      <div>
        <Button
          tone="text"
          onClick={() => setReporting(true)}
          aria-label={`Report this chapter: ${describeChapterTitle(chapter)}`}
        >
          Report this
        </Button>
      </div>
      {reporting && <ReportDialog eventId={chapter.id} onClose={() => setReporting(false)} />}
    </>
  );
};
