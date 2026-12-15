import Link from 'next/link';
import { bookPeriod, categoryName } from '@/lib/format';
import Icon from './Icon';

export default function BookCard({ book, locale, dict }) {
  const href = `/${locale}/library/${book.slug}`;
  const period = bookPeriod(book, locale, dict);

  return (
    <article className="card">
      <div className="card-media">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt="" className="book-cover" loading="lazy" />
        ) : (
          // Repeats the title, so screen readers skip it
          <div className="book-cover placeholder" aria-hidden="true">{book.title}</div>
        )}
      </div>
      <div className="card-body">
        <p className="eyebrow">{categoryName(book.category, locale)}</p>
        <h3 className="card-title">
          {/* This link covers the whole card (.stretched-link), so a click anywhere opens the book.
              prefetch={false}: the API counts a view each time a book is loaded, so loading it
              ahead of time (when the card scrolls into view) would count views nobody made. */}
          <Link href={href} className="stretched-link" prefetch={false}>{book.title}</Link>
        </h3>
        {book.author && <p className="muted card-author">{book.author}</p>}
        <p className="meta">
          <span className="badge" lang={book.language === 'RW' ? 'rw' : 'en'}>
            {dict.languages[book.language]}
          </span>
          {period && <span>{period}</span>}
        </p>
        <div className="card-actions">
          <Link className="btn btn-primary btn-sm" href={`${href}/read`} prefetch={false}>
            <Icon name="bookOpen" size={16} />
            {dict.book.read}
          </Link>
          <a
            className="btn btn-outline btn-sm btn-icon"
            href={`/api/books/${book.slug}/download`}
            aria-label={`${dict.book.download}: ${book.title}`}
            data-tooltip={dict.book.download}
          >
            <Icon name="download" size={18} />
          </a>
        </div>
      </div>
    </article>
  );
}
