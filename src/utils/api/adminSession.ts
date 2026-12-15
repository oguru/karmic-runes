import { data } from "react-router";

import { ADMIN_SESSION_PATH, CSRF_HEADER } from "@/constants/auth";
import { type AdminSession } from "@/models/api/AdminSession";

const REFUSED_STATUSES = [401, 403];

/**
 * The signed-in admin's session, or null when there is none or it is no longer allowed.
 */
export const fetchAdminSession = async (): Promise<AdminSession | null> => {
  const response = await fetch(ADMIN_SESSION_PATH);

  if (REFUSED_STATUSES.includes(response.status)) return null;
  if (!response.ok) throw data(null, { status: response.status });

  return response.json();
};

/**
 * Ends the session (or every session) on the server, then returns to the home page.
 */
export const signOut = async (path: string, { csrfToken }: AdminSession) => {
  await fetch(path, { method: "POST", headers: { [CSRF_HEADER]: csrfToken } });

  window.location.assign("/");
};
