import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { NavLink } from 'react-router';
import { primaryNav } from '@/app/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const items = [{ label: 'Home', to: '/' }, ...primaryNav];

export default function MobileNavSheet({ onClose }: { onClose: (restoreFocus: boolean) => void }) {
  return (
    <Dialog.Root open onOpenChange={(open) => (open ? undefined : onClose(true))}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 lg:hidden" />
        <Dialog.Content
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col border-l border-border bg-surface p-5 lg:hidden"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="eyebrow">Menu</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu">
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <nav aria-label="Mobile" className="mt-6">
            <ul className="flex flex-col">
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => onClose(false)}
                    className={({ isActive }) =>
                      cn(
                        'block border-b border-border py-3 text-lg',
                        isActive ? 'text-link' : 'text-foreground',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
