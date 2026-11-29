import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { site } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.contact.title, description: dict.contact.intro, alternates: alternates(locale, '/contact') };
}

export default async function ContactPage({ params }) {
  const { locale } = await params;
  const { contact } = getDictionary(locale);

  return (
    <div className="container">
      <header className="page-header">
        <h1>{contact.title}</h1>
        <p className="lead muted">{contact.intro}</p>
      </header>

      <div className="form-grid">
        <section className="panel" aria-labelledby="reach">
          <h2 id="reach" className="visually-hidden">{contact.title}</h2>
          <dl className="details">
            <dt>{contact.address}</dt>
            <dd><address style={{ fontStyle: 'normal' }}>{site.address[locale]}</address></dd>
            <dt>{contact.phone}</dt>
            <dd><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></dd>
            <dt>{contact.email}</dt>
            <dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
          </dl>
        </section>

        <section className="panel" aria-labelledby="times">
          <h2 id="times">{contact.serviceTimes}</h2>
          <ul>
            {site.serviceTimes[locale].map((line) => <li key={line}>{line}</li>)}
          </ul>
        </section>

        <section className="panel full" aria-labelledby="prayer">
          <h2 id="prayer">{contact.prayerTitle}</h2>
          <p>{contact.prayerText}</p>
          <div className="actions">
            <a className="btn btn-primary" href={`mailto:${site.email}?subject=${encodeURIComponent(contact.prayerTitle)}`}>
              {contact.email}
            </a>
            {site.whatsapp && (
              <a className="btn btn-outline" href={`https://wa.me/${site.whatsapp}`} rel="noopener noreferrer" target="_blank">
                {contact.whatsapp}
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
