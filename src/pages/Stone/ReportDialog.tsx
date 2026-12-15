import { type FormEvent, useId, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { Dialog } from "@/components/molecules/Dialog/Dialog";
import { TurnstileWidget } from "@/components/molecules/TurnstileWidget/TurnstileWidget";
import { REPORT_NOTE_LIMIT, REPORT_REASON_OPTIONS } from "@/constants/reports";
import { type ReportReason } from "@/models/reports/ReportReason";

import styles from "./ReportDialog.module.css";
import { useReportSubmission } from "./useReportSubmission";

type ReportDialogProps = { eventId: number; onClose: () => void };

/**
 * Asks why a chapter is being reported, with an optional note, and sends the report once the
 * Turnstile check passes. Reporting hides nothing; the curator decides.
 */
export const ReportDialog = ({ eventId, onClose }: ReportDialogProps) => {
  const { send, sending, sent, failure, canSend, verificationRound, setTurnstileToken } =
    useReportSubmission(eventId);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState("");
  const formId = useId();

  if (sent) {
    return (
      <Dialog
        title="Thank you"
        onCancel={onClose}
        actions={<Button onClick={onClose}>Close</Button>}
      >
        <p>The curator will take a look. Reporting does not hide anything by itself.</p>
      </Dialog>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (reason === null) return;

    await send({ reason, note });
  };

  return (
    <Dialog
      title="Report this chapter"
      onCancel={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form={formId} disabled={!canSend}>
            Send report
          </Button>
        </>
      }
    >
      <form id={formId} className={styles.form} onSubmit={handleSubmit}>
        <RadioGroup
          legend="What is wrong with it?"
          name="reason"
          options={REPORT_REASON_OPTIONS}
          value={reason}
          required
          disabled={sending}
          onChange={setReason}
        />
        <TextArea
          label="Anything to add? (optional)"
          hint={`${note.length} of ${REPORT_NOTE_LIMIT} characters`}
          maxLength={REPORT_NOTE_LIMIT}
          value={note}
          disabled={sending}
          onChange={(event) => setNote(event.target.value)}
        />
        <TurnstileWidget key={verificationRound} action="report" onToken={setTurnstileToken} />
        {failure && <p role="alert">{failure}</p>}
      </form>
    </Dialog>
  );
};
