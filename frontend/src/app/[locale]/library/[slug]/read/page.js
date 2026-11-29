import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = await apiGet(`/api/books/${encodeURIComponent(slug)}`, { revalidate: 300 });
  return book ? { title: book.title, robots: { index: false } } : {};
}

// Online reader. Uses the browser's own PDF viewer (zoom, search, page jump, print).
// Phones that can't show a PDF inside a page see the fallback links instead.
export default async function ReadPage({ params }) {
  const { locale, slug } = await params;
  const dict = getDictionary(locale);
  const book = await apiGet(`/api/books/${encodeURIComponent(slug)}`, { revalidate: 300 });
  if (!book) notFound();

  const downloadHref = `/api/books/${book.slug}/download`;

  return (
    <div className="reader">
      <div className="reader-bar">
        <Link href={`/${locale}/library/${book.slug}`}>← {dict.book.backToBook}</Link>
        <h1 lang={book.language === 'RW' ? 'rw' : 'en'}>{book.title}</h1>
        <div className="reader-bar-actions">
          <a className="btn btn-light btn-sm" href={book.fileUrl} target="_blank" rel="noopener">
            {dict.book.openNewTab}
          </a>
          <a className="btn btn-gold btn-sm" href={downloadHref}>{dict.book.download}</a>
        </div>
      </div>

      <object data={`${book.fileUrl}#view=FitH`} type="application/pdf" className="reader-frame" aria-label={book.title}>
        <div className="reader-fallback">
          <p>{dict.book.readerFallback}</p>
          <p>{dict.book.readerFallbackAction}</p>
          <div className="actions" style={{ justifyContent: 'center' }}>
            <a className="btn btn-primary" href={book.fileUrl} target="_blank" rel="noopener">{dict.book.openNewTab}</a>
            <a className="btn btn-outline" href={downloadHref}>{dict.book.download}</a>
          </div>
        </div>
      </object>
    </div>
  );
}
