import Link from 'next/link';
import { notFound } from 'next/navigation';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { bookPeriod, categoryName, formatSize } from '@/lib/format';
import Icon from '@/components/Icon';
import ShareButton from '@/components/ShareButton';

const getBook = (slug) => apiGet(`/api/books/${encodeURIComponent(slug)}`, { revalidate: 0 });

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const book = await getBook(slug);
  if (!book) return {};
  const description = book.description?.slice(0, 160) || `${book.title}${book.author ? ` – ${book.author}` : ''}`;
  return {
    title: book.title,
    description,
    alternates: alternates(locale, `/library/${slug}`),
    openGraph: { title: book.title, description, images: book.coverUrl ? [book.coverUrl] : undefined },
  };
}

export default async function BookPage({ params }) {
  const { locale, slug } = await params;
  const dict = getDictionary(locale);
  const book = await getBook(slug);
  if (!book) notFound();

  const href = `/${locale}/library/${book.slug}`;
  const period = bookPeriod(book, locale, dict);
  const bookLang = book.language === 'RW' ? 'rw' : 'en';

  // Structured data so search engines understand this is a book
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    author: book.author ? { '@type': 'Person', name: book.author } : undefined,
    inLanguage: bookLang,
    description: book.description || undefined,
    image: book.coverUrl || undefined,
    genre: categoryName(book.category, 'en'),
  };

  return (
    <div className="container section">
      <nav className="breadcrumb" aria-label={dict.nav.library}>
        <Link className="back-link" href={`/${locale}/library`}>
          <Icon name="arrowLeft" size={18} />
          {dict.book.back}
        </Link>
      </nav>

      <article className="book-detail">
        <div className="book-3d">
          {book.coverUrl ? (
            <img src={book.coverUrl} alt={book.title} className="book-cover" />
          ) : (
            <div className="book-cover placeholder" aria-hidden="true">{book.title}</div>
          )}
        </div>

        <div>
          <p className="eyebrow">
            <Link href={`/${locale}/library?category=${book.category.slug}`}>{categoryName(book.category, locale)}</Link>
          </p>
          <h1 lang={bookLang}>{book.title}</h1>

          <dl className="details">
            {book.author && (<><dt>{dict.book.author}</dt><dd>{book.author}</dd></>)}
            <dt>{dict.book.language}</dt>
            <dd>{dict.languages[book.language]}</dd>
            {period && (<><dt>{dict.book.period}</dt><dd>{period}</dd></>)}
            <dt>{dict.book.size}</dt>
            <dd>{formatSize(book.fileSize)}</dd>
            <dt>{dict.book.downloads}</dt>
            <dd>{book.downloads}</dd>
          </dl>

          <div className="actions">
            {/* No prefetch: loading a book counts a view in the API (see BookCard) */}
            <Link className="btn btn-primary" href={`${href}/read`} prefetch={false}>
              <Icon name="bookOpen" size={18} />
              {dict.book.read}
            </Link>
            <a className="btn btn-outline" href={`/api/books/${book.slug}/download`}>
              <Icon name="download" size={18} />
              {dict.book.downloadPdf} ({formatSize(book.fileSize)})
            </a>
            <ShareButton title={book.title} labels={{ share: dict.common.share, copied: dict.common.linkCopied }} />
          </div>

          {book.description && (
            <div className="prose" lang={bookLang}>
              {book.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          )}
        </div>
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </div>
  );
}
