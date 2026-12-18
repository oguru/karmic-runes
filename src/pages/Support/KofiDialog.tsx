import { Button } from "@/components/atoms/Button/Button";
import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { Dialog } from "@/components/molecules/Dialog/Dialog";
import { KOFI_URL } from "@/constants/site";

import styles from "./KofiDialog.module.css";

const KOFI_FRAME_URL = `${KOFI_URL}/?hidefeed=true&widget=true&embed=true`;

type KofiDialogProps = {
  onClose: () => void;
};

/**
 * Ko-fi's own donation form inside our dialog. Nothing is requested from Ko-fi until it is
 * rendered, and the plain link covers a form that will not load.
 */
export const KofiDialog = ({ onClose }: KofiDialogProps) => (
  <Dialog
    title="Support us on Ko-fi"
    onCancel={onClose}
    actions={
      <div className={styles.actions}>
        <ButtonLink tone="quiet" to={KOFI_URL} target="_blank" rel="noopener noreferrer">
          Go to Ko-fi
        </ButtonLink>
        <Button onClick={onClose}>Close</Button>
      </div>
    }
  >
    <iframe className={styles.frame} src={KOFI_FRAME_URL} title="Ko-fi donation form" />
  </Dialog>
);
