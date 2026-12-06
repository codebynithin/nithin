import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithRouter } from '@/test/render';
import CommandPalette from './command-palette';
import { filterQuickLinks, quickLinks } from './quick-links';
import { isPaletteShortcut } from './use-palette-shortcut';

describe('quick links', () => {
  it('matches every search term against labels and keywords', () => {
    expect(filterQuickLinks(quickLinks, 'cv').map((l) => l.id)).toEqual(['resume']);
    expect(filterQuickLinks(quickLinks, '  ')).toHaveLength(quickLinks.length);
    expect(filterQuickLinks(quickLinks, 'zzz')).toEqual([]);
  });

  it('recognises Ctrl/⌘ + Enter (previous shortcut) and Ctrl/⌘ + K', () => {
    expect(isPaletteShortcut({ key: 'Enter', metaKey: true, ctrlKey: false })).toBe(true);
    expect(isPaletteShortcut({ key: 'k', metaKey: false, ctrlKey: true })).toBe(true);
    expect(isPaletteShortcut({ key: 'k', metaKey: false, ctrlKey: false })).toBe(false);
  });
});

describe('<CommandPalette>', () => {
  it('filters, moves the active option with arrow keys, and navigates on Enter', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithRouter(<CommandPalette onClose={onClose} />);

    const input = screen.getByRole('combobox', { name: 'Search quick links' });
    expect(input).toHaveFocus();
    await user.type(input, 'projects');
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['Projects']);
    expect(input).toHaveAttribute('aria-activedescendant', options[0]?.id);

    await user.clear(input);
    await user.type(input, 'e');
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');

    await user.clear(input);
    await user.type(input, 'experience{Enter}');
    expect(onClose).toHaveBeenCalledWith(false);
    expect(screen.getByTestId('location')).toHaveTextContent('/experience/');
  });

  it('opens external links in a new tab without opener access', async () => {
    const user = userEvent.setup();
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderWithRouter(<CommandPalette onClose={() => undefined} />);
    await user.type(screen.getByRole('combobox'), 'linkedin{Enter}');
    expect(open).toHaveBeenCalledWith(
      'https://www.linkedin.com/in/codebynithin/',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithRouter(<CommandPalette onClose={onClose} />);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledWith(true);
  });
});
