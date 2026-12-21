import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { UNSUBSCRIBE_API_PATH } from "@/constants/watchers";
import { type UnsubscribeResult } from "@/models/watchers/UnsubscribeResult";
import { readRefusal } from "@/utils/api/readRefusal";

const NOT_FOUND_STATUS = 404;

/** Stops the emails an unsubscribe link stands for. */
export const unsubscribeWatcher = async (token: string): Promise<UnsubscribeResult> => {
  try {
    const response = await fetch(`${UNSUBSCRIBE_API_PATH}/${encodeURIComponent(token)}`, {
      method: "POST"
    });

    if (response.ok) return { type: "stopped", rune: await response.json() };

    if (response.status === NOT_FOUND_STATUS) return { type: "unknown" };

    return { type: "failed", message: readRefusal(await response.text()) };
  } catch {
    return { type: "failed", message: NETWORK_FAILURE_MESSAGE };
  }
};
