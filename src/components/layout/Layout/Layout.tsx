import { Link, Outlet } from "react-router";

import { SITE_NAME } from "@/constants/site";

import styles from "./Layout.module.css";

export const Layout = () => (
  <>
    <a className={styles.skipLink} href="#main">
      Skip to content
    </a>
    <header className={styles.header}>
      <Link className={styles.wordmark} to="/">
        {SITE_NAME}
      </Link>
      <nav aria-label="Main">
        <Link to="/about">About</Link>
      </nav>
    </header>
    <main className={styles.main} id="main">
      <Outlet />
    </main>
    <footer className={styles.footer}>
      <p>Painted by hand. Left for you to find.</p>
      <p>
        <Link to="/about">About and privacy</Link>
      </p>
    </footer>
  </>
);
