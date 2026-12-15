import { Link, Outlet } from "react-router";

import styles from "./Layout.module.css";

export const Layout = () => (
  <>
    <a className={styles.skipLink} href="#main">
      Skip to content
    </a>
    <header className={styles.header}>
      <Link className={styles.wordmark} to="/">
        Karmic Runes
      </Link>
    </header>
    <main className={styles.main} id="main">
      <Outlet />
    </main>
    <footer className={styles.footer}>
      <p>Painted by hand. Left for you to find.</p>
    </footer>
  </>
);
