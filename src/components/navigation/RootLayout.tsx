import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ScrollProgress } from '@/components/motion/ScrollProgress';

/** Resets scroll between routes, while preserving in-page anchors. */
function useScrollReset(): void {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
}

/**
 * Moves focus to the main landmark after a real route change so keyboard and
 * screen-reader users begin the new page at its content instead of wherever
 * the previous link left off. The first render is skipped (and Strict Mode's
 * double-invoke is tolerated by comparing against the previous path) so page
 * load never steals focus from the skip link.
 */
function useRouteFocus(): void {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
}

export function RootLayout() {
  useScrollReset();
  useRouteFocus();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-ink"
      >
        Skip to main content
      </a>
      <SiteHeader />
      {/* Keyed by path so each route gets a clean mount and the page-in
          transition replays; reduced motion swaps it for an instant render. */}
      <main
        id="main"
        key={pathname}
        tabIndex={-1}
        data-page-enter
        className="flex-1"
      >
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
