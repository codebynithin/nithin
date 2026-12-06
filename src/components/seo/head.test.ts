import { canonicalUrl, fullTitle, renderHeadTags, serializeJsonLd } from './head';

describe('head rendering', () => {
  it('builds canonical URLs on the production domain', () => {
    expect(canonicalUrl('/about')).toBe('https://codebynithin.com/about/');
    expect(canonicalUrl('/')).toBe('https://codebynithin.com/');
  });

  it('suffixes page titles with the site name', () => {
    expect(fullTitle('Projects')).toBe('Projects | Nithin V');
  });

  it('escapes attribute values', () => {
    const tags = renderHeadTags({ title: 'A "quoted" <title>', description: 'x & y', path: '/' });
    expect(tags).toContain('<title>A &quot;quoted&quot; &lt;title&gt; | Nithin V</title>');
    expect(tags).toContain('content="x &amp; y"');
  });

  it('marks not-found pages noindex', () => {
    expect(
      renderHeadTags({ title: 'x', description: 'y', path: '/404/', noindex: true }),
    ).toContain('content="noindex, follow"');
  });

  it('cannot break out of the JSON-LD script element', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
