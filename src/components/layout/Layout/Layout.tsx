import { useRef } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";

import { RuneMark } from "@/components/atoms/RuneMark/RuneMark";
import { CONTACT_PATH, RUNES_SECTION_ID, SITE_NAME, SUPPORT_PATH } from "@/constants/site";
import { useHeaderTone } from "@/hooks/useHeaderTone";
import targets from "@/styles/targets.module.css";
import { classNames } from "@/utils/view/classNames";
import { scrollToSectionOnClick } from "@/utils/view/scroll";

import { BackToTop } from "./BackToTop";
import styles from "./Layout.module.css";
import { SiteFooter } from "./SiteFooter";

export const Layout = () => {
  const tone = useHeaderTone();
  const headerRef = useRef<HTMLElement>(null);

  return (
    <>
      <a className={classNames(styles.skipLink, targets.tapTarget)} href="#main">
        Skip to content
      </a>
      <header ref={headerRef} tabIndex={-1} className={styles.header} data-tone={tone}>
        <Link
          className={classNames(styles.brand, targets.tapTarget)}
          to="/"
          viewTransition
          aria-label={SITE_NAME}
        >
          <RuneMark />
          <span className={styles.wordmark}>{SITE_NAME}</span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <Link
            className={classNames(styles.navLink, styles.runesLink, targets.tapTarget)}
            to={`/#${RUNES_SECTION_ID}`}
            onClick={scrollToSectionOnClick(RUNES_SECTION_ID)}
          >
            The runes
          </Link>
          <NavLink
            className={({ isActive }) =>
              classNames(styles.navLink, targets.tapTarget, isActive && styles.current)
            }
            to="/about"
            viewTransition
          >
            About
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              classNames(styles.navLink, targets.tapTarget, isActive && styles.current)
            }
            to={`/${CONTACT_PATH}`}
            viewTransition
          >
            Contact
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              classNames(styles.navLink, targets.tapTarget, isActive && styles.current)
            }
            to={`/${SUPPORT_PATH}`}
            viewTransition
          >
            Support us
          </NavLink>
        </nav>
      </header>
      <main className={styles.main} id="main">
        <Outlet />
      </main>
      <SiteFooter />
      <BackToTop returnFocusTo={headerRef} />
      <ScrollRestoration />
    </>
  );
};
