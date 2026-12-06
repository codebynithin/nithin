import type { ComponentProps } from 'react';
import { isExternalUrl } from '@/lib/links';

type ExternalLinkProps = Omit<ComponentProps<'a'>, 'target' | 'rel'> & { href: string };

/**
 * Anchor for destinations outside the site. External http(s) links open in a new tab
 * with rel="noopener noreferrer" and announce that to assistive technology.
 */
export function ExternalLink({ href, children, ...props }: ExternalLinkProps) {
  const external = isExternalUrl(href);
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    >
      {children}
      {external ? <span className="sr-only">, opens in a new tab</span> : null}
    </a>
  );
}
