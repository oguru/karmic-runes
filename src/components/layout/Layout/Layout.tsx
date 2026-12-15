import { Link, Outlet } from "react-router";

import { SITE_NAME } from "@/constants/site";
import targets from "@/styles/targets.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./Layout.module.css";

export const Layout = () => (
  <>
    <a className={classNames(styles.skipLink, targets.tapTarget)} href="#main">
      Skip to content
    </a>
    <header className={styles.header}>
      <Link className={classNames(styles.wordmark, targets.tapTarget)} to="/">
        {SITE_NAME}
      </Link>
      <nav aria-label="Main">
        <Link className={targets.tapTarget} to="/about">
          About
        </Link>
      </nav>
    </header>
    <main className={styles.main} id="main">
      <Outlet />
    </main>
    <footer className={styles.footer}>
      <p>Painted by hand. Left for you to find.</p>
      <p>
        <Link className={targets.tapTarget} to="/about">
          About and privacy
        </Link>
      </p>
    </footer>
  </>
);
