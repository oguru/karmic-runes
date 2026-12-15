import { Button } from "@/components/atoms/Button/Button";
import { Dialog } from "@/components/molecules/Dialog/Dialog";

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Asks before something that cannot be undone. It is open for as long as it is rendered; Escape
 * cancels it.
 */
export const ConfirmDialog = ({
  title,
  message,
  confirmLabel,
  busy = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) => (
  <Dialog
    title={title}
    onCancel={onCancel}
    actions={
      <>
        <Button onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p>{message}</p>
  </Dialog>
);
