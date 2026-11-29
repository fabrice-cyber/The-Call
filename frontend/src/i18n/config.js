export const locales = ['rw', 'en'];
export const defaultLocale = 'rw';

export const isLocale = (value) => locales.includes(value);

/** canonical + hreflang links for a page, e.g. alternates('en', '/library') */
export function alternates(locale, path = '') {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      rw: `/rw${path}`,
      en: `/en${path}`,
      'x-default': `/${defaultLocale}${path}`,
    },
  };
}
