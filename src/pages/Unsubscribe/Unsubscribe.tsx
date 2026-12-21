import { useState } from "react";
import { useParams } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { EmptyState } from "@/components/molecules/EmptyState/EmptyState";
import { type UnsubscribeResult } from "@/models/watchers/UnsubscribeResult";
import { unsubscribeWatcher } from "@/utils/api/unsubscribeWatcher";
import { getStoneTitle } from "@/utils/view/stones";

type UnsubscribeState = UnsubscribeResult | { type: "asking" | "stopping" };

/**
 * Where the link at the foot of a rune email lands. It asks before stopping anything, so a mail
 * app that opens links to check them cannot unsubscribe anyone by itself.
 */
export const Unsubscribe = () => {
  const { token = "" } = useParams();
  const [state, setState] = useState<UnsubscribeState>({ type: "asking" });

  const stop = async () => {
    setState({ type: "stopping" });
    setState(await unsubscribeWatcher(token));
  };

  if (state.type === "stopped") {
    return (
      <div role="status">
        <EmptyState glyph="check" heading="No more emails">
          <p>We will not email you again when {getStoneTitle(state.rune)} is found.</p>
          <p>
            <ButtonLink tone="quiet" to={`/${state.rune.id}`}>
              Back to {getStoneTitle(state.rune)}
            </ButtonLink>
          </p>
        </EmptyState>
      </div>
    );
  }

  if (state.type === "unknown") {
    return (
      <div role="status">
        <EmptyState glyph="check" heading="Already stopped">
          <p>That link has been used already, so you will not get any more of these emails.</p>
          <p>
            <ButtonLink tone="quiet" to="/">
              Meet the runes
            </ButtonLink>
          </p>
        </EmptyState>
      </div>
    );
  }

  return (
    <EmptyState glyph="envelope" heading="Stop these emails?">
      <p>
        We will stop emailing you when someone finds this rune. You can ask again from its find form
        whenever you like.
      </p>
      {state.type === "failed" && <p role="alert">{state.message}</p>}
      <p>
        <Button
          tone="primary"
          disabled={state.type === "stopping"}
          aria-busy={state.type === "stopping"}
          onClick={stop}
        >
          {state.type === "stopping" ? "Stopping…" : "Stop the emails"}
        </Button>
      </p>
    </EmptyState>
  );
};
