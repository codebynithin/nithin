import { lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { getHoliday, isDismissed, persistDismissal } from './season';

const HolidayScene = lazy(() => import('./holiday-scene'));

const subscribe = () => () => undefined;

/**
 * Seasonal decoration, shown from 20 December to 2 January. Pages are prerendered at build
 * time, so the date is only checked in the browser, and the scene is downloaded only in season.
 */
export function HolidayEffect() {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return isClient ? <SeasonalScene /> : null;
}

function SeasonalScene() {
  const [holiday, setHoliday] = useState(() => {
    const current = getHoliday(new Date());
    return current && !isDismissed(current, safeLocalStorage()) ? current : null;
  });
  if (!holiday) return null;

  return (
    <Suspense fallback={null}>
      <HolidayScene
        holiday={holiday}
        onDismiss={() => {
          persistDismissal(holiday, safeLocalStorage());
          setHoliday(null);
          // The focused button is about to disappear, so hand focus back to the page.
          document.getElementById('main-content')?.focus({ preventScroll: true });
        }}
      />
    </Suspense>
  );
}

/** Reading `window.localStorage` itself throws when the browser blocks site data. */
function safeLocalStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
