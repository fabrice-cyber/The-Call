import Link from 'next/link';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { categoryName, t } from '@/lib/format';
import BookCard from '@/components/BookCard';
import SermonCard from '@/components/SermonCard';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { alternates: alternates(locale, '') };
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  const [categories, books, sermons] = await Promise.all([
    apiGet('/api/categories?type=BOOK'),
    apiGet('/api/books?limit=4'),
    apiGet('/api/sermons?limit=3'),
  ]);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <h1>{dict.home.heroTitle}</h1>
          <p className="lead">{dict.home.heroText}</p>
          <div className="hero-actions">
            <Link className="btn btn-gold" href={`/${locale}/library`}>{dict.home.browseLibrary}</Link>
            <Link className="btn btn-light" href={`/${locale}/sermons`}>{dict.home.listenSermons}</Link>
          </div>
        </div>
        {/* Decorative illustration: missionaries carrying the light across the hills at sunrise */}
        <img className="hero-art" src="/images/hero-missionaries.svg" alt="" aria-hidden="true" />
      </section>

      {!categories && (
        <div className="container section">
          <p className="alert alert-info" role="status">{dict.common.loadError}</p>
        </div>
      )}

      {categories?.length > 0 && (
        <section className="container section" aria-labelledby="categories-title">
          <h2 id="categories-title">{dict.home.categoriesTitle}</h2>
          <ul className="category-grid">
            {categories.map((c) => (
              <li key={c.id}>
                <Link className="category-card" href={`/${locale}/library?category=${c.slug}`}>
                  <span className="category-name">{categoryName(c, locale)}</span>
                  <span className="muted">{t(dict.home.itemsCount, { count: c._count.books })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {books?.items?.length > 0 && (
        <section className="container section" aria-labelledby="books-title">
          <div className="section-head">
            <h2 id="books-title">{dict.home.latestBooks}</h2>
            <Link href={`/${locale}/library`}>{dict.common.viewAll} →</Link>
          </div>
          <ul className="grid grid-books">
            {books.items.map((book) => (
              <li key={book.id}><BookCard book={book} locale={locale} dict={dict} /></li>
            ))}
          </ul>
        </section>
      )}

      {sermons?.items?.length > 0 && (
        <section className="container section" aria-labelledby="sermons-title">
          <div className="section-head">
            <h2 id="sermons-title">{dict.home.latestSermons}</h2>
            <Link href={`/${locale}/sermons`}>{dict.common.viewAll} →</Link>
          </div>
          <ul className="grid grid-sermons">
            {sermons.items.map((sermon) => (
              <li key={sermon.id}><SermonCard sermon={sermon} locale={locale} dict={dict} /></li>
            ))}
          </ul>
        </section>
      )}

      <section className="container section">
        <blockquote className="verse">
          <p style={{ margin: 0 }}>“{dict.home.verse}”</p>
          <cite>{dict.home.verseRef}</cite>
        </blockquote>
      </section>
    </>
  );
}
