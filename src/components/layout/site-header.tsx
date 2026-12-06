import { Command } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { primaryNav } from '@/app/navigation';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/features/theme/theme-toggle';
import { cn } from '@/lib/cn';
import { MobileNav } from './mobile-nav';

interface SiteHeaderProps {
  onOpenPalette: () => void;
}

export function SiteHeader({ onOpenPalette }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-sm border border-border-strong font-mono text-xs font-medium"
          >
            NV
          </span>
          <span className="sr-only font-mono text-sm text-muted-foreground group-hover:text-foreground sm:not-sr-only">
            codebynithin
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-md px-3 py-2 text-sm transition-colors hover:text-foreground',
                      isActive
                        ? 'text-foreground underline decoration-accent decoration-2 underline-offset-[10px]'
                        : 'text-muted-foreground',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenPalette}
            aria-label="Open quick links (Ctrl or Command + K)"
            title="Quick links (Ctrl/⌘ + K)"
            aria-keyshortcuts="Control+K Meta+K Control+Enter Meta+Enter"
          >
            <Command aria-hidden="true" />
          </Button>
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
