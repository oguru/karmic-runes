import { Link, Outlet } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import {
  ADMIN_MAIL_PAGE_PATH,
  ADMIN_PAGE_PATH,
  ADMIN_QUEUE_PAGE_PATH,
  ADMIN_SETTINGS_PAGE_PATH
} from "@/constants/admin";
import { SIGN_OUT_EVERYWHERE_PATH, SIGN_OUT_PATH } from "@/constants/auth";
import { MAIL_HEADING, QUEUE_HEADING, SETTINGS_HEADING } from "@/constants/pageHeadings";
import { SITE_NAME } from "@/constants/site";
import { useAdminSession } from "@/hooks/useAdminSession";
import targets from "@/styles/targets.module.css";
import { signOut } from "@/utils/api/adminSession";
import { classNames } from "@/utils/view/classNames";

import styles from "./AdminLayout.module.css";

export const AdminLayout = () => {
  const session = useAdminSession();

  return (
    <>
      <header className={styles.header}>
        <Link className={classNames(styles.wordmark, targets.tapTarget)} to={ADMIN_PAGE_PATH}>
          {SITE_NAME} admin
        </Link>
        <nav className={styles.nav} aria-label="Admin">
          <Link className={targets.tapTarget} to={ADMIN_PAGE_PATH}>
            Runes
          </Link>
          <Link className={targets.tapTarget} to={ADMIN_QUEUE_PAGE_PATH}>
            {QUEUE_HEADING}
          </Link>
          <Link className={targets.tapTarget} to={ADMIN_MAIL_PAGE_PATH}>
            {MAIL_HEADING}
          </Link>
          <Link className={targets.tapTarget} to={ADMIN_SETTINGS_PAGE_PATH}>
            {SETTINGS_HEADING}
          </Link>
          <Link className={targets.tapTarget} to="/">
            Public site
          </Link>
          <Button onClick={() => signOut(SIGN_OUT_PATH, session)}>Sign out</Button>
          <Button onClick={() => signOut(SIGN_OUT_EVERYWHERE_PATH, session)}>
            Sign out everywhere
          </Button>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
};
