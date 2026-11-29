import Link from 'next/link';
import { notFound } from 'next/navigation';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { categoryName, formatDate } from '@/lib/format';

const getSermon = (slug) => apiGet(`/api/sermons/${encodeURIComponent(slug)}`, { revalidate: 0 });

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const sermon = await getSermon(slug);
  if (!sermon) return {};
  const description = sermon.description?.slice(0, 160) || [sermon.title, sermon.speaker].filter(Boolean).join(' – ');
  return {
    title: sermon.title,
    description,
    alternates: alternates(locale, `/sermons/${slug}`),
    openGraph: { title: sermon.title, description, images: sermon.thumbnailUrl ? [sermon.thumbnailUrl] : undefined },
  };
}

export default async function SermonPage({ params }) {
  const { locale, slug } = await params;
  const dict = getDictionary(locale);
  const sermon = await getSermon(slug);
  if (!sermon) notFound();

  const sermonLang = sermon.language === 'RW' ? 'rw' : 'en';

  return (
    <div className="container section">
      <nav className="breadcrumb" aria-label={dict.nav.sermons}>
        <Link href={`/${locale}/sermons`}>← {dict.sermons.back}</Link>
      </nav>

      <article style={{ maxWidth: 860 }}>
        {sermon.category && <p className="eyebrow">{categoryName(sermon.category, locale)}</p>}
        <h1 lang={sermonLang}>{sermon.title}</h1>
        <p className="meta" style={{ marginBottom: '1.25rem' }}>
          <span className="badge">{dict.languages[sermon.language]}</span>
          {sermon.speaker && <span>{dict.sermons.speaker}: {sermon.speaker}</span>}
          {sermon.preachedAt && (
            <time dateTime={sermon.preachedAt.slice(0, 10)}>{formatDate(sermon.preachedAt, locale)}</time>
          )}
        </p>

        {sermon.youtubeId && (
          // youtube-nocookie: YouTube's privacy-friendly embed
          <iframe
            className="media-frame"
            src={`https://www.youtube-nocookie.com/embed/${sermon.youtubeId}`}
            title={sermon.title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}

        {sermon.audioUrl && (
          <div className="panel" style={{ marginTop: '1rem' }}>
            <audio controls preload="metadata" src={sermon.audioUrl}>
              {dict.sermons.audioUnsupported}
            </audio>
          </div>
        )}

        <div className="actions">
          {sermon.youtubeUrl && (
            <a className="btn btn-outline" href={sermon.youtubeUrl} target="_blank" rel="noopener noreferrer">
              {dict.sermons.watchOnYoutube}
            </a>
          )}
          {sermon.audioUrl && (
            <a className="btn btn-primary" href={sermon.audioUrl} download>{dict.sermons.downloadAudio}</a>
          )}
        </div>

        {sermon.description && (
          <div className="prose" lang={sermonLang}>
            {sermon.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        )}
      </article>
    </div>
  );
}
