import { ADMIN_SESSION_PATH, CSRF_HEADER } from "@/constants/auth";
import { type AdminSession } from "@/models/api/AdminSession";
import { fetchJson } from "@/utils/api/fetchJson";

/**
 * The signed-in admin's session. A visitor without one gets the refusal thrown, which the admin
 * screens answer by going to sign in.
 */
export const fetchAdminSession = () => fetchJson<AdminSession>(ADMIN_SESSION_PATH);

/**
 * Ends the session (or every session) on the server, then returns to the home page.
 */
export const signOut = async (path: string, { csrfToken }: AdminSession) => {
  await fetch(path, { method: "POST", headers: { [CSRF_HEADER]: csrfToken } });

  window.location.assign("/");
};
