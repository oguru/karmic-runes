import { useEffect } from "react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";

import { ADMIN_PAGE_PATH } from "@/constants/admin";
import { REFUSED_STATUSES, SIGN_IN_PATH } from "@/constants/auth";

import styles from "./AdminLayout.module.css";

export const AdminError = () => {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;
  const isRefused = status !== null && REFUSED_STATUSES.includes(status);

  useEffect(() => {
    if (isRefused) window.location.assign(SIGN_IN_PATH);
  }, [isRefused]);

  return (
    <main className={styles.main}>
      {isRefused && <h1>Taking you to sign in</h1>}
      {status === 404 && (
        <>
          <h1>Rune not found</h1>
          <p>
            <Link to={ADMIN_PAGE_PATH}>Back to the runes</Link>
          </p>
        </>
      )}
      {!isRefused && status !== 404 && (
        <>
          <h1>Something went wrong</h1>
          <p>
            <Link to={ADMIN_PAGE_PATH}>Back to the runes</Link>
          </p>
        </>
      )}
    </main>
  );
};
