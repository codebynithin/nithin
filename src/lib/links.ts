/** Returns true for absolute http(s) URLs that leave this site. */
export function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?codebynithin\.com(\/|$)/i.test(href);
}

/** Only allow link schemes we intentionally publish. */
export function isSafeHref(href: string): boolean {
  return /^(https:\/\/|mailto:|\/|#)/i.test(href);
}
