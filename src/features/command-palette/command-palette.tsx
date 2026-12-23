import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, CornerDownLeft, FileDown, Search } from 'lucide-react';
import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { asset } from '@/lib/paths';
import { cn } from '@/lib/cn';
import { filterQuickLinks, quickLinks, type QuickLink } from './quick-links';

interface CommandPaletteProps {
  /** `restoreFocus` is false when the palette closes because the user navigated. */
  onClose: (restoreFocus: boolean) => void;
}

/**
 * Loaded on demand (React.lazy) and mounted only while open, so its state resets on each
 * opening and Radix restores focus to the previously focused element on close.
 */
export default function CommandPalette({ onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => filterQuickLinks(quickLinks, query), [query]);

  const select = (link: QuickLink) => {
    onClose(link.kind !== 'route');
    if (link.kind === 'route') {
      void navigate(link.href);
    } else if (link.kind === 'asset') {
      window.open(asset(link.href), '_blank', 'noopener,noreferrer');
    } else if (/^(mailto|tel):/.test(link.href)) {
      window.location.href = link.href;
    } else {
      window.open(link.href, '_blank', 'noopener,noreferrer');
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter' && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      const link = results[active];
      if (link) select(link);
    }
  };

  const optionId = (index: number) => `${listId}-option-${index}`;

  return (
    <Dialog.Root open onOpenChange={(open) => (open ? undefined : onClose(true))}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80" />
        <Dialog.Content
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-lg border border-border-strong bg-surface shadow-lg"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Quick links</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search aria-hidden="true" className="size-4 text-muted-foreground" />
            <input
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
              aria-label="Search quick links"
              placeholder="Jump to a page or link…"
              className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
            />
            <kbd className="rounded-sm border border-border px-1.5 font-mono text-xs text-muted-foreground">
              Esc
            </kbd>
          </div>
          <ul
            id={listId}
            role="listbox"
            aria-label="Quick links"
            className="max-h-[50vh] overflow-y-auto p-2"
          >
            {results.map((link, index) => (
              // Options are activated through the combobox; the click handler is a pointer convenience.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={link.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm',
                  index === active
                    ? 'bg-surface-elevated text-foreground'
                    : 'text-muted-foreground',
                )}
                onMouseMove={() => setActive(index)}
                onClick={() => select(link)}
              >
                <span>{link.label}</span>
                {link.kind === 'external' ? (
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                ) : link.kind === 'asset' ? (
                  <FileDown aria-hidden="true" className="size-4" />
                ) : index === active ? (
                  <CornerDownLeft aria-hidden="true" className="size-4" />
                ) : null}
              </li>
            ))}
            {results.length === 0 ? (
              <li
                role="option"
                aria-selected="false"
                aria-disabled="true"
                className="px-3 py-6 text-center text-sm text-muted-foreground"
              >
                No matching links.
              </li>
            ) : null}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
