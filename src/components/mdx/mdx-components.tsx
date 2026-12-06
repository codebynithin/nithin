import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { ExternalLink } from '@/components/ui/external-link';
import { isExternalUrl, isSafeHref } from '@/lib/links';
import { asset } from '@/lib/paths';

export function MdxLink({ href = '', children, ...props }: ComponentProps<'a'>) {
  if (!isSafeHref(href)) {
    // Unsupported schemes (javascript:, data:, …) render as plain text.
    return <span>{children}</span>;
  }
  if (isExternalUrl(href) || href.startsWith('mailto:')) {
    return (
      <ExternalLink href={href} {...props}>
        {children}
      </ExternalLink>
    );
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} {...props}>
      {children}
    </Link>
  );
}

export function MdxImage({ src = '', alt = '', ...props }: ComponentProps<'img'>) {
  return (
    <img
      src={src.startsWith('/') ? asset(src) : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="h-auto max-w-full rounded-md border border-border"
      {...props}
    />
  );
}

/** Scrollable code blocks must be keyboard-focusable (WCAG 2.1.1). */
export function MdxPre(props: ComponentProps<'pre'>) {
  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
  return <pre tabIndex={0} {...props} />;
}

export const mdxComponents: MDXComponents = {
  a: MdxLink,
  img: MdxImage,
  pre: MdxPre,
};
