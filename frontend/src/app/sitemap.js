import { apiGet } from '@/lib/api';
import { locales } from '@/i18n/config';

export const revalidate = 3600;

// Lists every public page in both languages so search engines can find them
export default async function sitemap() {
  const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
  const [books, sermons] = await Promise.all([
    apiGet('/api/books?limit=100', { revalidate: 3600 }),
    apiGet('/api/sermons?limit=100', { revalidate: 3600 }),
  ]);

  const paths = [
    '', '/about', '/library', '/sermons', '/contact',
    ...(books?.items ?? []).map((b) => `/library/${b.slug}`),
    ...(sermons?.items ?? []).map((s) => `/sermons/${s.slug}`),
  ];

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
    })),
  );
}
