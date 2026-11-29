import '../globals.css';
import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { site } from '@/lib/site';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
    title: { default: site.name[locale], template: `%s | ${site.name[locale]}` },
    description: dict.meta.description,
    openGraph: { siteName: site.name[locale], locale: locale === 'rw' ? 'rw_RW' : 'en_US', type: 'website' },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1d3557',
};

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale}>
      <body>
        <a href="#main" className="skip-link">{dict.nav.skip}</a>
        <Header locale={locale} dict={dict} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
