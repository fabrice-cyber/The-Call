import Link from 'next/link';
import { bookPeriod, categoryName } from '@/lib/format';

export default function BookCard({ book, locale, dict }) {
  const href = `/${locale}/library/${book.slug}`;
  const period = bookPeriod(book, locale, dict);

  return (
    <article className="card">
      {/* The cover repeats the title link, so it is hidden from screen readers and skipped by Tab */}
      <Link href={href} aria-hidden="true" tabIndex={-1}>
        {book.coverUrl ? (
          <img src={book.coverUrl} alt="" className="book-cover" loading="lazy" />
        ) : (
          <div className="book-cover placeholder">{book.title}</div>
        )}
      </Link>
      <div className="card-body">
        <p className="eyebrow">{categoryName(book.category, locale)}</p>
        <h3 className="card-title">
          <Link href={href}>{book.title}</Link>
        </h3>
        {book.author && <p className="muted" style={{ margin: 0 }}>{book.author}</p>}
        <p className="meta">
          <span className="badge" lang={book.language === 'RW' ? 'rw' : 'en'}>
            {dict.languages[book.language]}
          </span>
          {period && <span>{period}</span>}
        </p>
        <div className="card-actions">
          <Link className="btn btn-primary btn-sm" href={`${href}/read`}>
            {dict.book.read}
          </Link>
          <a className="btn btn-outline btn-sm" href={`/api/books/${book.slug}/download`}>
            {dict.book.download}
          </a>
        </div>
      </div>
    </article>
  );
}
