import Link from 'next/link';
import { site } from '@/lib/site';
import Navigation from './Navigation';

export default function Header({ locale, dict }) {
  const links = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/library`, label: dict.nav.library },
    { href: `/${locale}/sermons`, label: dict.nav.sermons },
    { href: `/${locale}/events`, label: dict.nav.events },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={`/${locale}`} className="brand">
          <picture>
            <source srcSet="/images/logo.webp" type="image/webp" />
            <img src="/images/logo.png" alt={site.name[locale]} className="brand-logo" width="600" height="399" />
          </picture>
        </Link>
        <Navigation
          links={links}
          locale={locale}
          labels={{ menu: dict.nav.menu, main: dict.nav.main, language: dict.nav.language }}
        />
      </div>
    </header>
  );
}
