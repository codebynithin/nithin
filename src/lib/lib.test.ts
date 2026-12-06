import { isExternalUrl, isSafeHref } from './links';
import { asset, normalizePath, paths, routerBasename } from './paths';

describe('paths', () => {
  it('builds trailing-slash detail routes', () => {
    expect(paths.project('4health')).toBe('/projects/4health/');
    expect(paths.article('hello')).toBe('/articles/hello/');
  });

  it.each([
    ['/', '/'],
    ['', '/'],
    ['/about', '/about/'],
    ['/about/', '/about/'],
    ['/projects/x?y=1#z', '/projects/x/'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizePath(input)).toBe(expected);
  });

  it('prefixes assets with the Vite base and has no basename at root', () => {
    expect(asset('/images/a.webp')).toBe('/images/a.webp');
    expect(routerBasename()).toBeUndefined();
  });
});

describe('links', () => {
  it('treats only other origins as external', () => {
    expect(isExternalUrl('https://github.com/codebynithin')).toBe(true);
    expect(isExternalUrl('https://codebynithin.com/about/')).toBe(false);
    expect(isExternalUrl('/projects/')).toBe(false);
    expect(isExternalUrl('mailto:a@b.c')).toBe(false);
  });

  it('allows only intended schemes', () => {
    expect(isSafeHref('https://example.com')).toBe(true);
    expect(isSafeHref('mailto:x@y.z')).toBe(true);
    expect(isSafeHref('/about/')).toBe(true);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('data:text/html,x')).toBe(false);
    expect(isSafeHref('http://insecure.example')).toBe(false);
  });
});
