import { animate } from 'motion/mini';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { useCommandPaletteShortcut } from '@/features/command-palette/use-palette-shortcut';
import { HolidayEffect } from '@/features/holidays/holiday-effect';

const CommandPalette = lazy(() => import('@/features/command-palette/command-palette'));

/**
 * Scrolls to the top on new navigations (not back/forward) and moves focus to the main
 * landmark so keyboard and screen-reader users start at the new page content.
 */
function useRouteFocus(mainRef: RefObject<HTMLElement | null>) {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    } else if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash, navigationType, mainRef]);
}

/**
 * Subtle fade between pages using Motion's WAAPI-based `animate` (small bundle cost).
 * Skipped on first load (content is prerendered) and when reduced motion is preferred.
 */
function usePageTransition(ref: RefObject<HTMLElement | null>, pathname: string) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const controls = animate(
      element,
      { opacity: [0, 1], transform: ['translateY(6px)', 'translateY(0)'] },
      { duration: 0.25, ease: 'easeOut' },
    );
    return () => controls.stop();
  }, [ref, pathname]);
}

export function RootLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteReturnFocus = useRef<HTMLElement | null>(null);
  const paletteOpenRef = useRef(paletteOpen);
  useEffect(() => {
    paletteOpenRef.current = paletteOpen;
  }, [paletteOpen]);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const openPalette = useCallback(() => {
    paletteReturnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPaletteOpen(true);
  }, []);
  const togglePalette = useCallback(() => {
    if (paletteOpenRef.current) setPaletteOpen(false);
    else openPalette();
  }, [openPalette]);
  useCommandPaletteShortcut(togglePalette);
  useRouteFocus(mainRef);
  usePageTransition(mainRef, pathname);

  useEffect(() => {
    // Marks the page interactive; used by end-to-end tests to wait for hydration.
    document.documentElement.dataset.hydrated = 'true';
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader onOpenPalette={openPalette} />
      <main id="main-content" ref={mainRef} tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter />
      <HolidayEffect />
      {paletteOpen ? (
        <Suspense fallback={null}>
          <CommandPalette
            onClose={(restoreFocus) => {
              setPaletteOpen(false);
              // After navigating, focus moves to the new page's main content instead.
              if (restoreFocus) requestAnimationFrame(() => paletteReturnFocus.current?.focus());
            }}
          />
        </Suspense>
      ) : null}
    </>
  );
}
