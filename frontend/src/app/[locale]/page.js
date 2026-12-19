import Link from 'next/link';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { categoryName, t } from '@/lib/format';
import BookCard from '@/components/BookCard';
import SermonCard from '@/components/SermonCard';
import EventCard from '@/components/EventCard';
import Icon from '@/components/Icon';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { alternates: alternates(locale, '') };
}

// Number that counts up when the page opens (CSS only; the real number is in the HTML)
function CountUp({ value }) {
  return (
    <span className="stat-value count-up" style={{ '--to': value }}>
      <span className="visually-hidden">{value}</span>
    </span>
  );
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  const [categories, books, sermons, events] = await Promise.all([
    apiGet('/api/categories?type=BOOK'),
    apiGet('/api/books?limit=4'),
    apiGet('/api/sermons?limit=3'),
    apiGet('/api/events?when=upcoming&limit=3', { revalidate: 30 }),
  ]);

  const stats = books && sermons
    ? [
        { value: books.total, label: dict.home.statsBooks },
        { value: sermons.total, label: dict.home.statsSermons },
      ]
    : null;

  return (
    <>
      <section className="hero hero-photo" aria-label={dict.home.heroTitle}>
        <div className="container hero-inner">
          <h1>{dict.home.heroTitle}</h1>
          <p className="hero-verse-ref">{dict.home.heroVerseRef}</p>
          <p className="lead">{dict.home.heroText}</p>
          <div className="hero-actions">
            <Link className="btn btn-gold" href={`/${locale}/library`}>
              <Icon name="bookOpen" size={18} />
              {dict.home.browseLibrary}
            </Link>
            <Link className="btn btn-light" href={`/${locale}/sermons`}>
              <Icon name="headphones" size={18} />
              {dict.home.listenSermons}
            </Link>
          </div>
          {stats && (
            <ul className="hero-stats">
              {stats.map((s) => (
                <li key={s.label}>
                  <CountUp value={s.value} />
                  <span className="stat-label">{s.label}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="banner-credit">{dict.home.photoCredit}</p>
        </div>
      </section>

      {/* Short preview of the About page; its text comes from "about" in the dictionaries */}
      <section className="container section" aria-labelledby="about-title">
        <div className="about-teaser" data-reveal>
          <div className="about-teaser-photo" aria-hidden="true" />
          <div className="about-teaser-text">
            <h2 id="about-title">{dict.about.title}</h2>
            <p>{dict.about.intro}</p>
            <Link className="btn btn-primary" href={`/${locale}/about`}>
              {dict.home.aboutMore}
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Only shown when something is planned */}
      {events?.items?.length > 0 && (
        <section className="container section" aria-labelledby="events-title">
          <div className="section-head" data-reveal>
            <h2 id="events-title">{dict.home.upcomingEvents}</h2>
            <Link className="link-arrow" href={`/${locale}/events`}>
              {dict.common.viewAll} <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <ul className="grid grid-events">
            {events.items.map((event) => (
              <li key={event.id} data-reveal><EventCard event={event} locale={locale} /></li>
            ))}
          </ul>
        </section>
      )}

      {!categories && (
        <div className="container section">
          <p className="alert alert-info" role="status">{dict.common.loadError}</p>
        </div>
      )}

      {categories?.length > 0 && (
        <section className="container section" aria-labelledby="categories-title">
          <div className="section-head" data-reveal>
            <h2 id="categories-title">{dict.home.categoriesTitle}</h2>
            <Link className="link-arrow" href={`/${locale}/library`}>
              {dict.common.viewAll} <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <ul className="category-grid">
            {categories.map((c) => (
              <li key={c.id} data-reveal>
                <Link className="category-card" href={`/${locale}/library?category=${c.slug}`}>
                  <span className="category-icon" aria-hidden="true">
                    <Icon name={c.dateMode === 'NONE' ? 'book' : 'calendar'} size={22} />
                  </span>
                  <span className="category-text">
                    <span className="category-name">{categoryName(c, locale)}</span>
                    <span className="category-count">{t(dict.home.itemsCount, { count: c._count.books })}</span>
                  </span>
                  <Icon name="arrowRight" size={20} className="category-arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {books?.items?.length > 0 && (
        <section className="container section" aria-labelledby="books-title">
          <div className="section-head" data-reveal>
            <h2 id="books-title">{dict.home.latestBooks}</h2>
            <Link className="link-arrow" href={`/${locale}/library`}>
              {dict.common.viewAll} <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <ul className="grid grid-books">
            {books.items.map((book) => (
              <li key={book.id} data-reveal><BookCard book={book} locale={locale} dict={dict} /></li>
            ))}
          </ul>
        </section>
      )}

      {sermons?.items?.length > 0 && (
        <section className="container section" aria-labelledby="sermons-title">
          <div className="section-head" data-reveal>
            <h2 id="sermons-title">{dict.home.latestSermons}</h2>
            <Link className="link-arrow" href={`/${locale}/sermons`}>
              {dict.common.viewAll} <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <ul className="grid grid-sermons">
            {sermons.items.map((sermon) => (
              <li key={sermon.id} data-reveal><SermonCard sermon={sermon} locale={locale} dict={dict} /></li>
            ))}
          </ul>
        </section>
      )}

      <section
        className="photo-band verse-band"
        style={{ '--banner-image': 'url(/images/photos/open-book.webp)', '--banner-position': 'center 75%' }}
      >
        <div className="container">
          <blockquote className="verse" data-reveal>
            <p style={{ margin: 0 }}>“{dict.home.verse}”</p>
            <cite>{dict.home.verseRef}</cite>
          </blockquote>
        </div>
      </section>
    </>
  );
}
