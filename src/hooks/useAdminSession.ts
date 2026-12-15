import { useRouteLoaderData } from "react-router";

import { ADMIN_ROUTE_ID } from "@/constants/admin";
import { type AdminSession } from "@/models/api/AdminSession";

/**
 * The session the admin layout loaded. Only valid inside the admin routes.
 */
export const useAdminSession = (): AdminSession => {
  const session = useRouteLoaderData<AdminSession>(ADMIN_ROUTE_ID);

  if (!session) throw new Error("useAdminSession needs the admin layout above it");

  return session;
};
