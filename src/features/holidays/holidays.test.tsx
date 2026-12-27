import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HolidayEffect } from './holiday-effect';
import { HOLIDAY_DISMISSED_KEY, getHoliday, holidayGreeting, isDismissed } from './season';

describe('getHoliday', () => {
  it.each([
    [new Date(2026, 11, 19, 23, 59, 59), null],
    [new Date(2026, 11, 20), { phase: 'christmas', year: 2027 }],
    [new Date(2026, 11, 26, 23, 59, 59), { phase: 'christmas', year: 2027 }],
    [new Date(2026, 11, 27), { phase: 'new-year', year: 2027 }],
    [new Date(2027, 0, 1), { phase: 'new-year', year: 2027 }],
    [new Date(2027, 0, 2, 23, 59, 59), { phase: 'new-year', year: 2027 }],
    [new Date(2027, 0, 3), null],
    [new Date(2027, 5, 25), null],
    [new Date(2031, 11, 25), { phase: 'christmas', year: 2032 }],
  ])('%s', (date, expected) => {
    expect(getHoliday(date)).toEqual(expected);
  });

  it('greets with the year being welcomed', () => {
    expect(holidayGreeting({ phase: 'christmas', year: 2027 })).toBe('Merry Christmas');
    expect(holidayGreeting({ phase: 'new-year', year: 2027 })).toBe('Happy New Year 2027');
  });

  it('remembers a dismissal for that season only, and survives blocked storage', () => {
    const storage = { getItem: () => '2027' };
    expect(isDismissed({ phase: 'new-year', year: 2027 }, storage)).toBe(true);
    expect(isDismissed({ phase: 'christmas', year: 2028 }, storage)).toBe(false);
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(isDismissed({ phase: 'christmas', year: 2027 }, blocked)).toBe(false);
  });
});

describe('<HolidayEffect>', () => {
  beforeEach(() => {
    // jsdom does not implement canvas.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.useFakeTimers({ toFake: ['Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders nothing out of season', () => {
    vi.setSystemTime(new Date(2027, 2, 1));
    const { container } = render(<HolidayEffect />);
    expect(container).toBeEmptyDOMElement();
  });

  it('can be turned off for the rest of the season', async () => {
    vi.setSystemTime(new Date(2026, 11, 24));
    const user = userEvent.setup();
    const { unmount } = render(<HolidayEffect />);
    expect(await screen.findByText('Merry Christmas')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Turn off holiday effects' }));
    expect(screen.queryByText('Merry Christmas')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(HOLIDAY_DISMISSED_KEY)).toBe('2027');

    unmount();
    vi.setSystemTime(new Date(2027, 0, 1));
    const { container } = render(<HolidayEffect />);
    expect(container).toBeEmptyDOMElement();
  });
});
