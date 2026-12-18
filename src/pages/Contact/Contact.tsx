import { useSearchParams } from "react-router";

import { TurnstileWidget } from "@/components/molecules/TurnstileWidget/TurnstileWidget";
import { CONTACT_RUNE_PARAM } from "@/constants/contact";
import { CONTACT_EMAIL } from "@/constants/site";
import { parseRuneNumber } from "@/utils/runes/parseRuneNumber";

import styles from "./Contact.module.css";
import { ContactLetter } from "./ContactLetter";
import { useContactSubmission } from "./useContactSubmission";

export const Contact = () => {
  const [searchParams] = useSearchParams();
  const submission = useContactSubmission();
  const { verificationRound, setTurnstileToken } = submission;

  return (
    <>
      <ContactLetter
        submission={submission}
        verification={
          <TurnstileWidget key={verificationRound} action="contact" onToken={setTurnstileToken} />
        }
        runeNumber={parseRuneNumber(searchParams.get(CONTACT_RUNE_PARAM) ?? "")}
      />
      <p className={styles.direct}>
        Prefer email? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
    </>
  );
};
