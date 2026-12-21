import { useState } from "react";
import { useRevalidator } from "react-router";

import { NETWORK_FAILURE_MESSAGE } from "@/constants/messages";
import { useAdminSession } from "@/hooks/useAdminSession";
import { readAdminFailure, sendAdmin } from "@/utils/api/adminApi";

type ActionOptions = { method: "POST" | "PUT" | "DELETE"; body?: unknown };

/**
 * Runs changes against the admin API one at a time, tracking whether one is in flight and why the
 * last one failed. After a change that worked the page's data is reloaded, unless `refresh` is
 * false.
 */
export const useAdminAction = () => {
  const { csrfToken } = useAdminSession();
  const { revalidate } = useRevalidator();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (
    path: string,
    options: ActionOptions,
    { refresh = true }: { refresh?: boolean } = {}
  ): Promise<Response | null> => {
    setBusy(true);
    setError(null);

    try {
      const response = await sendAdmin(path, { ...options, csrfToken });

      if (!response.ok) {
        setError(await readAdminFailure(response));

        return null;
      }

      if (refresh) await revalidate();

      return response;
    } catch {
      setError(NETWORK_FAILURE_MESSAGE);

      return null;
    } finally {
      setBusy(false);
    }
  };

  return { run, busy, error };
};

/** The `run` function of `useAdminAction`, for helpers that make several changes in turn. */
export type AdminActionRunner = ReturnType<typeof useAdminAction>["run"];
