import Link from 'next/link';
import { categoryName, formatDate } from '@/lib/format';

export default function SermonCard({ sermon, locale, dict }) {
  const href = `/${locale}/sermons/${sermon.slug}`;
  const isVideo = sermon.type === 'VIDEO';

  return (
    <article className="card">
      <Link href={href} aria-hidden="true" tabIndex={-1} className="sermon-thumb">
        {sermon.thumbnailUrl ? (
          <img src={sermon.thumbnailUrl} alt="" loading="lazy" />
        ) : (
          <span className="icon">{isVideo ? '▶' : '♪'}</span>
        )}
      </Link>
      <div className="card-body">
        <p className="meta">
          <span className="badge badge-gold">{isVideo ? dict.sermons.video : dict.sermons.audio}</span>
          <span className="badge">{dict.languages[sermon.language]}</span>
          {sermon.category && <span>{categoryName(sermon.category, locale)}</span>}
        </p>
        <h3 className="card-title">
          <Link href={href}>{sermon.title}</Link>
        </h3>
        <p className="meta">
          {sermon.speaker && <span>{sermon.speaker}</span>}
          {sermon.preachedAt && (
            <time dateTime={sermon.preachedAt.slice(0, 10)}>{formatDate(sermon.preachedAt, locale)}</time>
          )}
        </p>
      </div>
    </article>
  );
}
