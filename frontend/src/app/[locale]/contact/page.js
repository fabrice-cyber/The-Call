import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { site } from '@/lib/site';
import CopyButton from '@/components/CopyButton';
import Icon from '@/components/Icon';
import PageBanner from '@/components/PageBanner';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.contact.title, description: dict.contact.intro, alternates: alternates(locale, '/contact') };
}

export default async function ContactPage({ params }) {
  const { locale } = await params;
  const { contact, common } = getDictionary(locale);
  const copyLabels = { label: common.copy, copiedLabel: common.copied };

  return (
    <>
      <PageBanner image="photos/prayer" position="center 65%">
        <h1>{contact.title}</h1>
        <p className="lead">{contact.intro}</p>
      </PageBanner>

      <div className="container">
        <section aria-labelledby="reach">
          <h2 id="reach" className="visually-hidden">{contact.title}</h2>
          <ul className="contact-grid">
            <li className="info-card" data-reveal>
              <span className="info-icon" aria-hidden="true"><Icon name="mapPin" size={24} /></span>
              <span className="contact-label">{contact.address}</span>
              <address className="contact-value">{site.address[locale]}</address>
            </li>
            <li className="info-card" data-reveal>
              <span className="info-icon" aria-hidden="true"><Icon name="phone" size={24} /></span>
              <span className="contact-label">{contact.phone}</span>
              <span className="contact-value">
                <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
              </span>
              <CopyButton value={site.phone} {...copyLabels} />
            </li>
            <li className="info-card" data-reveal>
              <span className="info-icon" aria-hidden="true"><Icon name="mail" size={24} /></span>
              <span className="contact-label">{contact.email}</span>
              <span className="contact-value">
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </span>
              <CopyButton value={site.email} {...copyLabels} />
            </li>
          </ul>
        </section>

        <div className="contact-columns">
          <section className="panel" aria-labelledby="times" data-reveal>
            <h2 id="times">{contact.serviceTimes}</h2>
            <ul className="times-list">
              {site.serviceTimes[locale].map((line) => (
                <li key={line}>
                  <Icon name="clock" size={20} />
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section className="prayer-panel" aria-labelledby="prayer" data-reveal>
            <Icon name="heart" className="prayer-panel-art" size={190} />
            <h2 id="prayer">{contact.prayerTitle}</h2>
            <p>{contact.prayerText}</p>
            <div className="actions">
              <a className="btn btn-gold" href={`mailto:${site.email}?subject=${encodeURIComponent(contact.prayerTitle)}`}>
                <Icon name="mail" size={18} />
                {contact.email}
              </a>
              {site.whatsapp && (
                <a className="btn btn-light" href={`https://wa.me/${site.whatsapp}`} rel="noopener noreferrer" target="_blank">
                  <Icon name="message" size={18} />
                  {contact.whatsapp}
                </a>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
