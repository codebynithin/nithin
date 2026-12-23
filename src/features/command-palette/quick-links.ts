import { primaryNav } from '@/app/navigation';
import { profile } from '@/content/profile';
import { paths } from '@/lib/paths';
import { site } from '@/lib/site';

export interface QuickLink {
  id: string;
  label: string;
  /** Internal route, public asset path, or external URL. */
  href: string;
  kind: 'route' | 'asset' | 'external';
  keywords?: string;
}

/** Quick links carried over from the previous site's Ctrl/⌘ + Enter menu, plus every page. */
export const quickLinks: QuickLink[] = [
  { id: 'home', label: 'Home', href: paths.home, kind: 'route' },
  ...primaryNav.map<QuickLink>((item) => ({
    id: item.to,
    label: item.label,
    href: item.to,
    kind: 'route',
  })),
  {
    id: 'resume',
    label: 'Download resume (PDF)',
    href: profile.resume,
    kind: 'asset',
    keywords: 'cv pdf',
  },
  {
    id: 'github',
    label: 'GitHub profile',
    href: profile.social.github,
    kind: 'external',
    keywords: 'code',
  },
  { id: 'linkedin', label: 'LinkedIn profile', href: profile.social.linkedin, kind: 'external' },
  {
    id: 'source',
    label: 'Source code of this site',
    href: site.sourceRepository,
    kind: 'external',
    keywords: 'github repository',
  },
  {
    id: 'email',
    label: `Email ${profile.email}`,
    href: `mailto:${profile.email}`,
    kind: 'external',
  },
  {
    id: 'phone',
    label: `Call ${profile.phone.display}`,
    href: profile.phone.href,
    kind: 'external',
    keywords: 'phone mobile',
  },
];

export function filterQuickLinks(links: QuickLink[], query: string): QuickLink[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return links;
  return links.filter((link) => {
    const haystack = `${link.label} ${link.keywords ?? ''}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
