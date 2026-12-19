import Link from 'next/link';
import { eventBadge, eventDateTime, eventWhen } from '@/lib/format';
import Icon from './Icon';

export default function EventCard({ event, locale, past = false }) {
  const { day, month } = eventBadge(event, locale);
  const { date, time } = eventWhen(event, locale);

  return (
    <article className={past ? 'card event-card is-past' : 'card event-card'}>
      {event.imageUrl && (
        <div className="card-media event-media">
          <img src={event.imageUrl} alt="" loading="lazy" />
        </div>
      )}
      <div className="card-body event-body">
        <time className="event-badge" dateTime={eventDateTime(event.startsAt)} aria-hidden="true">
          <span className="event-badge-month">{month}</span>
          <span className="event-badge-day">{day}</span>
        </time>
        <div className="event-text">
          <h3 className="card-title">
            <Link href={`/${locale}/events/${event.slug}`} className="stretched-link">{event.title}</Link>
          </h3>
          <p className="meta event-meta">
            <span className="meta-item">
              <Icon name="calendar" size={14} />
              <time dateTime={eventDateTime(event.startsAt)}>{date}</time>
            </span>
            {time && (
              <span className="meta-item">
                <Icon name="clock" size={14} />
                {time}
              </span>
            )}
            {event.location && (
              <span className="meta-item">
                <Icon name="mapPin" size={14} />
                {event.location}
              </span>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}
