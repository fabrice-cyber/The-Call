import Link from 'next/link';
import { site } from '@/lib/site';
import Icon from './Icon';

export default function Footer({ locale, dict }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <picture>
              <source srcSet="/images/logo.webp" type="image/webp" />
              <img src="/images/logo.png" alt="" className="footer-logo" width="600" height="399" loading="lazy" />
            </picture>
            <h2>{site.name[locale]}</h2>
            <p><em>“{site.tagline[locale]}”</em> ({site.taglineRef[locale]})</p>
            <p>{site.address[locale]}</p>
          </div>
          <div>
            <h2>{dict.footer.quickLinks}</h2>
            <ul>
              <li><Link href={`/${locale}/library`}>{dict.nav.library}</Link></li>
              <li><Link href={`/${locale}/sermons`}>{dict.nav.sermons}</Link></li>
              <li><Link href={`/${locale}/events`}>{dict.nav.events}</Link></li>
              <li><Link href={`/${locale}/about`}>{dict.nav.about}</Link></li>
              <li><Link href={`/${locale}/contact`}>{dict.nav.contact}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{dict.nav.contact}</h2>
            <ul className="footer-contact">
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, '')}`}>
                  <Icon name="phone" size={16} />
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>
                  <Icon name="mail" size={16} />
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © {year} {site.name[locale]}. {dict.footer.rights} ·{' '}
          <Link href={`/${locale}/admin`} rel="nofollow">{dict.footer.staff}</Link>
        </div>
      </div>
    </footer>
  );
}
