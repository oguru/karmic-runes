import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { CONTROLLER_API_PATH, CONTROLLER_UNAVAILABLE_MESSAGE } from "@/constants/privacy";
import { type ControllerNameResult } from "@/models/privacy/ControllerNameResult";

/**
 * Asks the Worker for the name of the person responsible for the site's data. It is fetched only
 * when a visitor asks, so it is never in the page or the code.
 */
export const fetchControllerName = async (): Promise<ControllerNameResult> => {
  try {
    const response = await fetch(CONTROLLER_API_PATH);

    if (!response.ok) return { type: "failed", message: CONTROLLER_UNAVAILABLE_MESSAGE };

    const { name }: { name: string } = await response.json();

    return { type: "found", name };
  } catch {
    return { type: "failed", message: NETWORK_FAILURE_MESSAGE };
  }
};
