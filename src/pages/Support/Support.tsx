import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { TapedNote } from "@/components/molecules/TapedNote/TapedNote";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";

import { KofiDialog } from "./KofiDialog";
import styles from "./Support.module.css";

const KOFI_NOTE_ID = "kofi-note";

export const Support = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <article className={styles.support}>
      <header>
        <p className={classNames(typography.hand, styles.hello)}>Made for the joy of it.</p>
        <h1>Support us</h1>
        <p className={styles.lead}>
          Karmic Runes is free to find, follow and share, and always will be.
        </p>
      </header>
      <StoneSection headingId="why-heading" heading="Why we do this">
        <p>
          We paint every rune by hand, tuck it somewhere kind and wait to hear where it ends up.
          Nobody is paid and nobody is asked for anything. We do it for the joy of spreading a
          little positivity, and for the moment a stranger&rsquo;s day gets a bit brighter.
        </p>
      </StoneSection>
      <StoneSection headingId="help-heading" heading="If you would like to help">
        <p>
          Paint, varnish, brushes and a steady supply of stones all add up, and so does keeping this
          website running. If a rune has made you smile and you would like to help us keep making
          them, you can leave a small tip on Ko-fi. It goes towards supplies and running costs, and
          every bit is appreciated.
        </p>
        <p className={styles.beforeNote}>
          There is never any obligation. Finding a rune, sharing its story and leaving it for the
          next person is already the best support there is.
        </p>
        <TapedNote>
          <div className={styles.donate}>
            <p className={classNames(typography.hand, styles.ask)}>A coffee, or a pot of paint?</p>
            <Button
              tone="glow"
              aria-haspopup="dialog"
              aria-describedby={KOFI_NOTE_ID}
              onClick={() => setIsDialogOpen(true)}
            >
              <Glyph name="heart" />
              Support us on Ko-fi
            </Button>
            <p id={KOFI_NOTE_ID} className={styles.small}>
              Ko-fi is a separate website with its own privacy policy, and it is only contacted once
              you open this.
            </p>
          </div>
        </TapedNote>
      </StoneSection>
      {isDialogOpen && <KofiDialog onClose={() => setIsDialogOpen(false)} />}
    </article>
  );
};
