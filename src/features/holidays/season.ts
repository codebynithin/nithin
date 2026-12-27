export type HolidayPhase = 'christmas' | 'new-year';

export interface Holiday {
  phase: HolidayPhase;
  /** The year being welcomed: 2027 for the season running 20 Dec 2026 – 2 Jan 2027. */
  year: number;
}

/**
 * The holiday running on the given date in the visitor's own time zone, or null out of season.
 * Christmas is 20–26 December and New Year is 27 December – 2 January, every year.
 */
export function getHoliday(date: Date): Holiday | null {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11 && day >= 20) {
    return { phase: day <= 26 ? 'christmas' : 'new-year', year: date.getFullYear() + 1 };
  }
  if (month === 0 && day <= 2) return { phase: 'new-year', year: date.getFullYear() };
  return null;
}

export function holidayGreeting({ phase, year }: Holiday): string {
  return phase === 'christmas' ? 'Merry Christmas' : `Happy New Year ${year}`;
}

/** Holds the season (its `year`) in which the visitor turned the effect off. */
export const HOLIDAY_DISMISSED_KEY = 'holiday-effect-dismissed';

export function isDismissed(
  { year }: Holiday,
  storage: Pick<Storage, 'getItem'> | undefined,
): boolean {
  try {
    return storage?.getItem(HOLIDAY_DISMISSED_KEY) === String(year);
  } catch {
    return false;
  }
}

export function persistDismissal(
  { year }: Holiday,
  storage: Pick<Storage, 'setItem'> | undefined,
): void {
  try {
    storage?.setItem(HOLIDAY_DISMISSED_KEY, String(year));
  } catch {
    // Storage may be blocked; the effect still turns off for this visit.
  }
}
