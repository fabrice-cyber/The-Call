import Link from 'next/link';
import { notFound } from 'next/navigation';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { eventDateTime, eventWhen } from '@/lib/format';
import { site } from '@/lib/site';
import Icon from '@/components/Icon';
import ShareButton from '@/components/ShareButton';

const getEvent = (slug) => apiGet(`/api/events/${encodeURIComponent(slug)}`, { revalidate: 30 });

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const event = await getEvent(slug);
  if (!event) return {};
  const { date } = eventWhen(event, locale);
  const description = event.description?.slice(0, 160) || [date, event.location].filter(Boolean).join(' · ');
  return {
    title: event.title,
    description,
    alternates: alternates(locale, `/events/${slug}`),
    openGraph: { title: event.title, description, images: event.imageUrl ? [event.imageUrl] : undefined },
  };
}

export default async function EventPage({ params }) {
  const { locale, slug } = await params;
  const dict = getDictionary(locale);
  const event = await getEvent(slug);
  if (!event) notFound();

  const { date, time } = eventWhen(event, locale);
  const { events: e } = dict;

  // schema.org data so search engines can show the event with its date and place
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    startDate: eventDateTime(event.startsAt),
    endDate: event.endsAt ? eventDateTime(event.endsAt) : undefined,
    description: event.description || undefined,
    image: event.imageUrl || undefined,
    location: event.location ? { '@type': 'Place', name: event.location, address: event.location } : undefined,
    organizer: { '@type': 'Organization', name: site.name[locale] },
  };

  return (
    <div className="container section">
      <nav className="breadcrumb" aria-label={dict.nav.events}>
        <Link className="back-link" href={`/${locale}/events`}>
          <Icon name="arrowLeft" size={18} />
          {e.back}
        </Link>
      </nav>

      <article className="event-detail">
        <h1>{event.title}</h1>

        <dl className="event-facts">
          <div>
            <dt><Icon name="calendar" size={18} />{e.when}</dt>
            <dd>
              <time dateTime={eventDateTime(event.startsAt)}>{date}</time>
              {time && <><br />{time}</>}
            </dd>
          </div>
          {event.location && (
            <div>
              <dt><Icon name="mapPin" size={18} />{e.where}</dt>
              <dd>{event.location}</dd>
            </div>
          )}
        </dl>

        {event.imageUrl && <img className="event-poster" src={event.imageUrl} alt="" />}

        {event.description && (
          <div className="prose">
            {event.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        )}

        <div className="actions">
          {event.link && (
            <a className="btn btn-primary" href={event.link} target="_blank" rel="noopener noreferrer">
              <Icon name="external" size={18} />
              {e.moreInfo}
            </a>
          )}
          <ShareButton title={event.title} labels={{ share: dict.common.share, copied: dict.common.linkCopied }} />
        </div>
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </div>
  );
}
