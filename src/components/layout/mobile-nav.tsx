import { Menu } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

const MobileNavSheet = lazy(() => import('./mobile-nav-sheet'));

/** Menu button for small screens. The sheet (Radix Dialog) is loaded on first open. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" />
      </Button>
      {open ? (
        <Suspense fallback={null}>
          <MobileNavSheet
            onClose={(restoreFocus) => {
              setOpen(false);
              // After navigating, focus moves to the new page's main content instead.
              if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
            }}
          />
        </Suspense>
      ) : null}
    </>
  );
}
