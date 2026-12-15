import Link from 'next/link';
import { notFound } from 'next/navigation';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet } from '@/lib/api';
import { categoryName, formatDate } from '@/lib/format';
import AudioPlayer from '@/components/AudioPlayer';
import Icon from '@/components/Icon';
import ShareButton from '@/components/ShareButton';
import YouTubePlayer from '@/components/YouTubePlayer';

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
  const { sermons: s } = dict;

  return (
    <div className="container section">
      <nav className="breadcrumb" aria-label={dict.nav.sermons}>
        <Link className="back-link" href={`/${locale}/sermons`}>
          <Icon name="arrowLeft" size={18} />
          {s.back}
        </Link>
      </nav>

      <article className="sermon-detail">
        {sermon.category && <p className="eyebrow">{categoryName(sermon.category, locale)}</p>}
        <h1 lang={sermonLang}>{sermon.title}</h1>
        <p className="meta" style={{ marginBottom: '1.25rem' }}>
          <span className="badge">{dict.languages[sermon.language]}</span>
          {sermon.speaker && (
            <span className="meta-item">
              <Icon name="user" size={15} />
              {s.speaker}: {sermon.speaker}
            </span>
          )}
          {sermon.preachedAt && (
            <span className="meta-item">
              <Icon name="calendar" size={15} />
              <time dateTime={sermon.preachedAt.slice(0, 10)}>{formatDate(sermon.preachedAt, locale)}</time>
            </span>
          )}
        </p>

        {sermon.youtubeId && (
          <YouTubePlayer
            id={sermon.youtubeId}
            title={sermon.title}
            thumbnail={sermon.thumbnailUrl}
            watchUrl={sermon.youtubeUrl}
            playLabel={s.playVideo}
          />
        )}

        {sermon.audioUrl && (
          <AudioPlayer
            src={sermon.audioUrl}
            title={sermon.title}
            artist={sermon.speaker}
            artwork={sermon.thumbnailUrl}
            storageKey={`sermonPosition:${sermon.slug}`}
            labels={{
              play: s.play,
              pause: s.pause,
              rewind: s.rewind,
              forward: s.forward,
              speed: s.speed,
              mute: s.mute,
              unmute: s.unmute,
              seek: s.seek,
              resume: s.resume,
              unsupported: s.audioUnsupported,
            }}
          />
        )}

        <div className="actions">
          {sermon.youtubeUrl && (
            <a className="btn btn-outline" href={sermon.youtubeUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="external" size={18} />
              {s.watchOnYoutube}
            </a>
          )}
          {sermon.audioUrl && (
            <a className="btn btn-primary" href={sermon.audioUrl} download>
              <Icon name="download" size={18} />
              {s.downloadAudio}
            </a>
          )}
          <ShareButton title={sermon.title} labels={{ share: dict.common.share, copied: dict.common.linkCopied }} />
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
