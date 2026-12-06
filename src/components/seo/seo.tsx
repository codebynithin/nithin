import { use, useEffect } from 'react';
import { canonicalUrl, fullTitle, type HeadData } from './head';
import { HeadCollectorContext } from './head-collector';

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.append(element);
  }
  element.setAttribute('content', content);
}

/**
 * Declares the document head for a route. During prerendering the data is written into
 * static HTML; in the browser it keeps the title and key meta tags in sync on navigation.
 */
export function Seo(props: HeadData) {
  const collector = use(HeadCollectorContext);
  collector?.collect(props);

  const { title, description, path, noindex } = props;
  useEffect(() => {
    const resolvedTitle = fullTitle(title);
    const url = canonicalUrl(path);
    document.title = resolvedTitle;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }, [title, description, path, noindex]);

  return null;
}
