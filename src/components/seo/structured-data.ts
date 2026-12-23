import type { ArticleMeta } from '@/content/schema';
import { profile, skillGroups } from '@/content/profile';
import { paths } from '@/lib/paths';
import { site } from '@/lib/site';
import { canonicalUrl, type JsonLd } from './head';

export function personJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site.url}/#person`,
    name: profile.name,
    url: `${site.url}/`,
    image: `${site.url}${site.ogImage}`,
    jobTitle: profile.currentRole,
    description: site.description,
    email: `mailto:${profile.email}`,
    telephone: profile.phone.href.replace('tel:', ''),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ernakulam',
      addressRegion: 'Kerala',
      addressCountry: 'IN',
    },
    worksFor: { '@type': 'Organization', name: 'Sorice Solutions Pvt. Ltd.' },
    knowsAbout: skillGroups.flatMap((group) => group.items).slice(0, 24),
    sameAs: [profile.social.github, profile.social.linkedin],
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: `${site.url}/`,
    name: `${site.name} — Portfolio`,
    author: { '@id': `${site.url}/#person` },
  };
}

export function articleJsonLd(article: ArticleMeta): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    url: canonicalUrl(paths.article(article.slug)),
    mainEntityOfPage: canonicalUrl(paths.article(article.slug)),
    image: `${site.url}${site.ogImage}`,
    articleSection: article.category,
    keywords: article.tags.join(', '),
    author: {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: profile.name,
      url: `${site.url}/`,
    },
  };
}
