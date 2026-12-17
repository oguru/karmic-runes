import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import layout from "@/styles/layout.module.css";

type ShareRuneProps = {
  title: string;
};

type CopyStatus = "idle" | "copied" | "failed";

export const ShareRune = ({ title }: ShareRuneProps) => {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const canShare = typeof navigator.share === "function";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  const shareLink = () =>
    navigator.share({ title, url: window.location.href }).catch(() => undefined);

  return (
    <StoneSection headingId="share-heading" heading="Share">
      <p className={layout.actions}>
        <Button onClick={copyLink}>
          <Glyph name="link" />
          Copy link
        </Button>
        {canShare && (
          <Button onClick={shareLink}>
            <Glyph name="share" />
            Share
          </Button>
        )}
      </p>
      <p role="status">
        {copyStatus === "copied" && "Link copied."}
        {copyStatus === "failed" && "Could not copy the link. Copy it from the address bar."}
      </p>
    </StoneSection>
  );
};
